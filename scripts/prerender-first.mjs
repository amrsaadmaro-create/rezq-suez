// أول شاشة: بنكتب كروت أول الوظايف جوه الـHTML نفسه، عشان تظهر مع الـCSS
// قبل ما ملف الجافاسكريبت ينزل أصلاً. الـHTML ده مش مكتوب بإيد: بيتاخد من
// رسم التطبيق الحقيقي (نفس الكروت ونفس الخط والمسافات)، وبعدين رياكت بياخد
// مكانه. لو حصل أي غلط، السكربت بيسيب الصفحة زي ما هي.
//
// الأرقام اللي بتتعرض (إجمالي الوظايف وعدّ كل مجال ومنطقة وسطر آخر تحديث)
// بتتحسب من التطبيق نفسه على القايمة الكاملة، وبتتكتب مع أول ٢٠ وظيفة بس.
// الباقي (٢٦٠ وظيفة) بيتحمّل بعد الرسم في الخلفية، فالـHTML بيبقى صغير.
//
// الملف بيتنفّذ على مرحلتين:
//   ١) القايمة الكاملة → ناخد شكل الشاشة وأرقامها من التطبيق نفسه.
//   ٢) أول ٢٠ وظيفة + الأرقام → نرسم تاني ونقارن. لو الشكلين متطابقين بنكتب
//      النسخة الصغيرة. لو فيه أي فرق بنرجع للقايمة الكاملة (زي ما كان).
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
const INDEX = fileURLToPath(new URL('../docs/index.html', import.meta.url));
const PORT = 8911;
const HEAD_COUNT = 20;

// القايمة المنشورة (docs/jobs.json) هي الأحدث دايمًا: الخط اليومي بيكتبها من
// الشيت. لو مش موجودة بنرجع لملف public.
const JOBS_FILE = existsSync(fileURLToPath(new URL('../docs/jobs.json', import.meta.url)))
    ? fileURLToPath(new URL('../docs/jobs.json', import.meta.url))
    : fileURLToPath(new URL('../public/jobs.json', import.meta.url));

const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: DOCS, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await wait(800);

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: 'new', args: ['--no-sandbox', '--disable-gpu'], serviceWorkers: 'block' });

// بترسم الصفحة بالبيانات اللي بنحقنها، وبترجّع شكل #root والأرقام.
async function render(payload, file) {
    writeFileSync(file, payload.html);
    const page = await browser.newPage();
    try {
        await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        // بنمنع القايمة الكاملة، عشان نصور نفس الحالة اللي المستخدم بيشوفها في أول لحظة.
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            if (/jobs\.json|jobs-first\.json|approved-jobs\.json|build\.json/.test(req.url())) req.abort().catch(() => {});
            else req.continue().catch(() => {});
        });
        await page.goto(`http://localhost:${PORT}/${file.split('/').pop()}?rezq-boot=1`, { waitUntil: 'networkidle2' });
        for (let i = 0; i < 80; i += 1) {
            const n = await page.evaluate(() => document.querySelectorAll('.sj-card').length).catch(() => 0);
            if (n > 0) break;
            await wait(100);
        }
        await page.evaluate(() => (document.fonts && document.fonts.ready ? document.fonts.ready : null)).catch(() => {});
        await wait(700);
        const out = await page.evaluate(() => {
            const root = document.getElementById('root');
            const last = document.querySelector('.sj-last-update');
            const boot = typeof window.__rezqBoot === 'function' ? window.__rezqBoot() : null;
            return { html: root ? root.innerHTML : '', lastUpdate: last ? String(last.textContent || '').trim() : '', boot };
        });
        return out;
    } finally {
        await page.close().catch(() => {});
    }
}

function payloadHtml(markup, data) {
    const index = readFileSync(INDEX, 'utf8');
    const json = `<script id="jobs-first-data" type="application/json">${JSON.stringify(data)}</script>\n    <div id="root">${markup}</div>`;
    return { html: index.replace('<div id="root"></div>', json) };
}


// بيستبدل اللي جوه <div id="root"> بوسوم div متوازنة (مش regex، عشان الكروت
// جواها divs متداخلة). بيرجّع null لو مفيش #root.
function replaceRoot(html, markup) {
    const start = html.indexOf('<div id="root">');
    if (start < 0) return null;
    let i = html.indexOf('>', start) + 1;
    let depth = 1;
    while (i < html.length && depth > 0) {
        const open = html.indexOf('<div', i);
        const close = html.indexOf('</div>', i);
        if (close < 0) break;
        if (open >= 0 && open < close) {
            depth += 1;
            i = open + 4;
        } else {
            depth -= 1;
            i = close + 6;
        }
    }
    return `${html.slice(0, start)}<div id="root">${markup}</div>${html.slice(i)}`;
}

let result = null;
try {
    const fullRaw = readFileSync(JOBS_FILE, 'utf8');
    const fullData = JSON.parse(fullRaw);
    const savedAt = fullData && fullData.savedAt ? fullData.savedAt : new Date().toISOString();
    const fullPayload = payloadHtml('', { savedAt, jobs: Array.isArray(fullData) ? fullData : fullData.jobs });

    // ١) القايمة الكاملة: شكل الشاشة + الأرقام من التطبيق نفسه.
    const full = await render(fullPayload, `${DOCS}__boot-full.html`);
    if (!full.html || !full.html.includes('sj-card') || !full.boot) {
        console.log('prerender-first: مفيش كروت أو مفيش أرقام، الصفحة زي ما هي');
    } else {
        // ٢) أول ٢٠ وظيفة + نفس الأرقام.
        const head = {
            savedAt,
            meta: { total: full.boot.total, fields: full.boot.fields, areas: full.boot.areas, lastUpdate: full.lastUpdate },
            jobs: full.boot.jobs.slice(0, HEAD_COUNT),
        };
        const small = await render(payloadHtml('', head), `${DOCS}__boot-head.html`);
        if (small.html === full.html) {
            result = { html: small.html, data: head, full: false };
        } else {
            // فيه فرق: بنكتب النسخة الكاملة (السلوك القديم) بدل ما نغامر.
            result = { html: full.html, data: { savedAt, jobs: Array.isArray(fullData) ? fullData : fullData.jobs }, full: true };
            const at = [...small.html].findIndex((ch, i) => ch !== full.html[i]);
            console.log(`prerender-first: الشكلين مختلفين عند حرف ${at} — رجعنا للقايمة الكاملة`);
        }
    }
} catch (err) {
    console.log(`prerender-first: ${err && err.message ? err.message : err}`);
} finally {
    await browser.close();
    server.kill();
    for (const name of ['__boot-full.html', '__boot-head.html']) {
        try {
            unlinkSync(`${DOCS}${name}`);
        } catch {
            /* الملف مش موجود */
        }
    }
}

if (!result) process.exit(0);
const index = readFileSync(INDEX, 'utf8');
// بنشيل أي بلوك بيانات قديم، وبنستبدل اللي جوه #root. ده بيخلي السكربت ينفع
// يتنفّذ تاني على صفحة متولّدة قبل كده (الخط اليومي بيعيده بعد كل تحديث).
const block = `<script id="jobs-first-data" type="application/json">${JSON.stringify(result.data)}</script>\n    `;
const stripped = index.replace(/<script id="jobs-first-data" type="application\/json">[\s\S]*?<\/script>\s*/, '');
const withData = replaceRoot(stripped, result.html);
if (withData === null) {
    console.log('prerender-first: #root مش موجود، مفيش تغيير');
    process.exit(0);
}
writeFileSync(INDEX, withData.replace('<div id="root">', `${block}<div id="root">`));
console.log(
    `prerender-first: أول شاشة اتكتبت في الـHTML (${Math.round(result.html.length / 1024)}KB كروت، ${Math.round(
        JSON.stringify(result.data).length / 1024,
    )}KB بيانات${result.full ? ' — القايمة الكاملة' : ` — أول ${HEAD_COUNT} وظيفة`})`,
);
