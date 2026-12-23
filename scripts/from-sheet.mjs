// بيحوّل قراءة تاب «وظايف الشركات» من الشيت لملف public/jobs.json
// اللي التطبيق بيقرا منه على نفس الموقع.
//
// الاستخدام:
//   node scripts/from-sheet.mjs /path/sheet.json
//
// الملف اللي بيدخله ممكن يكون واحد من اتنين:
//   1. رد Google Sheets API زي ما هو: { values: [[header...], [row...], ...] }
//   2. أو { jobs: [...] } جاهز بنفس شكل jobs.json
//
// الأعمدة بتتقرا بالاسم مش بالحرف، زي Apps Script بالظبط، عشان لو عمود
// اتحرك أو اتضاف ما يحصلش غلط. الصفوف اللي «حالة النشر» بتاعتها «منشورة»
// بس هي اللي بتدخل الملف.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../public/jobs.json', import.meta.url));

const input = process.argv[2];
if (!input) {
    console.error('from-sheet: لازم مسار ملف الشيت');
    process.exit(1);
}

let data;
try {
    data = JSON.parse(readFileSync(input, 'utf8'));
} catch (err) {
    console.error(`from-sheet: مش قادرين نقرا ${input}`);
    process.exit(1);
}

const HEADERS = {
    ref: 'المرجع',
    company: 'اسم الشركة',
    contact: 'طريقة التقديم',
    phone: 'الموبايل',
    email: 'الإيميل',
    title: 'الوظيفة',
    place: 'المكان',
    salary: 'الراتب',
    req: 'الشروط',
    date: 'التاريخ والوقت',
    posted: 'تاريخ نشر الإعلان',
    category: 'المجال',
};
const PUBLISH = 'حالة النشر';
const PUBLISHED = 'منشورة';

function fromGrid(values) {
    const head = (values[0] || []).map((h) => String(h || '').trim());
    const at = (name) => head.indexOf(name);
    const idx = {};
    for (const [key, name] of Object.entries(HEADERS)) idx[key] = at(name);
    const publishAt = at(PUBLISH);
    if (publishAt < 0) {
        console.error('from-sheet: عمود «حالة النشر» مش موجود في الشيت');
        process.exit(1);
    }
    const rows = [];
    for (const row of values.slice(1)) {
        const cell = (i) => (i >= 0 && i < row.length && row[i] != null ? String(row[i]) : '');
        if (cell(publishAt).trim() !== PUBLISHED) continue;
        const job = {};
        for (const [key, i] of Object.entries(idx)) job[key] = cell(i);
        rows.push(job);
    }
    return rows;
}

let jobs;
if (Array.isArray(data)) jobs = data;
else if (Array.isArray(data.jobs)) jobs = data.jobs;
else if (Array.isArray(data.values)) jobs = fromGrid(data.values);
else {
    console.error('from-sheet: الملف مش فيه values ولا jobs');
    process.exit(1);
}

if (jobs.length === 0) {
    // مش بنكتب ملف فاضي: صفر وظايف في الموقع أسوأ من ملف قديم.
    console.error('from-sheet: مفيش ولا صف «منشورة» — مش بنكتب ملف فاضي');
    process.exit(1);
}

writeFileSync(OUT, JSON.stringify({ savedAt: new Date().toISOString(), jobs }));
console.log(`from-sheet: ${jobs.length} وظيفة`);
