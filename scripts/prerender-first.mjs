// أول شاشة: بنكتب كروت أول ٤٠ وظيفة جوه الـHTML نفسه، عشان تظهر مع الـCSS
// قبل ما ملف الجافاسكريبت ينزل أصلاً. الـHTML ده مش مكتوب بإيد: بيتاخد من
// رسم التطبيق الحقيقي (نفس الكروت ونفس الخط والمسافات)، وبعدين رياكت بياخد
// مكانه. لو حصل أي غلط، السكربت بيسيب الصفحة زي ما هي.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
const INDEX = fileURLToPath(new URL('../docs/index.html', import.meta.url));
const PORT = 8911;

const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: DOCS, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await wait(800);
let html = '';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: 'new', args: ['--no-sandbox', '--disable-gpu'], serviceWorkers: 'block' });
try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    // بنمنع القايمة الكاملة، عشان نصور نفس الحالة اللي المستخدم بيشوفها في أول لحظة.
    await page.setRequestInterception(true);
    page.on('request', (req) => {
        if (/jobs\.json|approved-jobs\.json|build\.json/.test(req.url())) req.abort().catch(() => {});
        else req.continue().catch(() => {});
    });
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle2' });
    for (let i = 0; i < 60; i += 1) {
        const n = await page.evaluate(() => document.querySelectorAll('.sj-card').length).catch(() => 0);
        if (n > 0) break;
        await wait(100);
    }
    await wait(700);
    html = await page.evaluate(() => {
        const root = document.getElementById('root');
        return root ? root.innerHTML : '';
    });
} finally {
    await browser.close();
    server.kill();
}

if (!html || !html.includes('sj-card')) {
    console.log('prerender-first: مفيش كروت، الصفحة زي ما هي');
    process.exit(0);
}
const index = readFileSync(INDEX, 'utf8');
if (!index.includes('<div id="root"></div>')) {
    console.log('prerender-first: #root مش موجود، مفيش تغيير');
    process.exit(0);
}
const first = readFileSync(fileURLToPath(new URL('../public/jobs.json', import.meta.url)), 'utf8');
const withData = `<script id="jobs-first-data" type="application/json">${first}</script>\n    <div id="root">${html}</div>`;
writeFileSync(INDEX, index.replace('<div id="root"></div>', withData));
console.log(`prerender-first: أول شاشة اتكتبت في الـHTML (${Math.round(html.length / 1024)}KB)`);
