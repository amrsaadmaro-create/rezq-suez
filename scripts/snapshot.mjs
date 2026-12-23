// بياخد نسخة من الوظايف المنشورة ويكتبها ملف ثابت jobs.json على GitHub Pages،
// عشان التطبيق يفتح بسرعة من ملف مضغوط بدل ما يستنى Apps Script.
//
// المصدر الافتراضي هو الخدمة (Apps Script). لو الخدمة واقعة أو راجعة خطأ،
// النشر ما بيقفش: بنسيب الملف القديم اللي في public/jobs.json زي ما هو
// وبنكمّل. ولو الملف القديم نفسه مش موجود، ساعتها بس بنفشل.
//
// وينفع نغذّيه من ملف جاهز بدل الخدمة: node scripts/snapshot.mjs --from /path/jobs.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const OUT = fileURLToPath(new URL('../public/jobs.json', import.meta.url));

function keepOldFile(reason) {
    if (existsSync(OUT)) {
        console.warn(`snapshot: ${reason} — النشر هيكمّل بالملف القديم في public/jobs.json`);
        process.exit(0);
    }
    console.error(`snapshot: ${reason} — ومفيش ملف قديم نحتفظ بيه`);
    process.exit(1);
}

function write(payload) {
    writeFileSync(OUT, JSON.stringify(payload));
    console.log(`snapshot: ${payload.jobs.length} وظيفة`);
}

// مصدر ملف جاهز (نفس شكل jobs.json: { savedAt, jobs } أو قايمة على طول).
const fromFlag = process.argv.indexOf('--from');
if (fromFlag > -1) {
    const path = process.argv[fromFlag + 1];
    if (!path) keepOldFile('--from من غير مسار');
    try {
        const data = JSON.parse(readFileSync(path, 'utf8'));
        const jobs = Array.isArray(data) ? data : data && data.jobs;
        if (!Array.isArray(jobs) || jobs.length === 0) keepOldFile('الملف البديل مفيهوش وظايف');
        write({ savedAt: new Date().toISOString(), jobs });
    } catch (err) {
        keepOldFile(`مش قادرين نقرا ${path}`);
    }
    process.exit(0);
}

let text = '';
try {
    const res = await fetch(ENDPOINT, { cache: 'no-store' });
    text = await res.text();
} catch (err) {
    keepOldFile('الخدمة مش موجودة');
}

const start = text.indexOf('(');
const end = text.lastIndexOf(')');
if (start < 0 || end < 0) keepOldFile('رد غير متوقع من الخدمة');

let data = null;
try {
    data = JSON.parse(text.slice(start + 1, end));
} catch (err) {
    keepOldFile('رد الخدمة مش JSON');
}
if (!data || data.ok !== true || !Array.isArray(data.jobs) || data.jobs.length === 0) {
    keepOldFile('الخدمة مرجّعتش قايمة وظايف');
}

write({ savedAt: new Date().toISOString(), jobs: data.jobs });
