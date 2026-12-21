// بياخد نسخة من الوظايف المنشورة من الخدمة ويكتبها ملف ثابت jobs.json
// على GitHub Pages، عشان التطبيق يفتح بسرعة من ملف مضغوط بدل ما يستنى Apps Script.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';

const res = await fetch(ENDPOINT, { cache: 'no-store' });
const text = await res.text();
const start = text.indexOf('(');
const end = text.lastIndexOf(')');
if (start < 0 || end < 0) {
    console.error('snapshot: رد غير متوقع من الخدمة');
    process.exit(1);
}
const data = JSON.parse(text.slice(start + 1, end));
if (!data || data.ok !== true || !Array.isArray(data.jobs)) {
    console.error('snapshot: الخدمة مرجّعتش قايمة وظايف');
    process.exit(1);
}
const payload = { savedAt: new Date().toISOString(), jobs: data.jobs };
writeFileSync(fileURLToPath(new URL('../public/jobs.json', import.meta.url)), JSON.stringify(payload));
console.log(`snapshot: ${data.jobs.length} وظيفة`);
