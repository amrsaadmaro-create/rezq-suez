// بيقسّم ملف الوظايف: القايمة بتحتاج العنوان والشركة والراتب والتواصل بس،
// ونص الإعلان الكامل (req) بيتشال في ملف تاني بيتحمّل عند فتح الوظيفة أو البحث.
// نفس المحتوى، بس أول فتح للتطبيق بينزل أقل من نص الحجم.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LIST = fileURLToPath(new URL('../public/jobs.json', import.meta.url));
const DETAIL = fileURLToPath(new URL('../public/jobs-detail.json', import.meta.url));

const raw = JSON.parse(readFileSync(LIST, 'utf8'));
const jobs = Array.isArray(raw) ? raw : raw.jobs || [];
const details = {};
// وظيفة تواصلها الوحيد مكتوب جوه نص الإعلان (رقم/إيميل/لينك) بنسيب نصها في
// القايمة: من غير كده كانت هتختفي لأن مفيش وسيلة تقديم ظاهرة.
const contactElsewhere = (job) => {
    const contact = String(job.contact || '');
    return Boolean(job.phone || job.email || job.sourceUrl) || /https?:\/\//.test(contact) || /\d{7,}/.test(contact) || /[\w.\-+]+@[\w.\-]+\.\w+/.test(contact);
};
const slim = jobs.map((job) => {
    // مفتاح التفاصيل لازم يطابق job.id اللي التطبيق بيستخدمه (emp-…).
    const raw = String(job.id || job.ref || '');
    const id = raw.startsWith('emp-') ? raw : raw ? `emp-${raw}` : '';
    if (!id || !job.req) return job;
    if (!contactElsewhere(job)) return job;
    // إعلان كاتب «آخر ميعاد للتقديم» بنسيب نصه: القفل التلقائي بيقرا الميعاد من
    // نص الإعلان نفسه، وشيله كان هيرجّع إعلانات منتهية للقايمة.
    if (/آخر\s*(ميعاد|موعد)/.test(String(job.req))) return job;
    details[id] = { req: job.req };
    return { ...job, req: '' };
});

const out = Array.isArray(raw) ? slim : { ...raw, jobs: slim };
writeFileSync(LIST, JSON.stringify(out));
writeFileSync(DETAIL, JSON.stringify({ jobs: details }));

const before = JSON.stringify(raw).length;
const after = JSON.stringify(out).length;
const detailSize = JSON.stringify({ jobs: details }).length;
console.log(`split-jobs: ${jobs.length} وظيفة — القايمة ${Math.round(before / 1024)}KB ← ${Math.round(after / 1024)}KB، التفاصيل ${Math.round(detailSize / 1024)}KB`);
