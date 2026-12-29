// بيقسّم ملف الوظايف: القايمة بتحتاج العنوان والشركة والراتب والتواصل بس،
// ونص الإعلان الكامل (req) بيتشال في ملف تاني بيتحمّل عند فتح الوظيفة أو البحث.
// نفس المحتوى، بس أول فتح للتطبيق بينزل أقل من نص الحجم.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LIST = fileURLToPath(new URL('../public/jobs.json', import.meta.url));
const DETAIL = fileURLToPath(new URL('../public/jobs-detail.json', import.meta.url));
const FIRST = fileURLToPath(new URL('../public/jobs-first.json', import.meta.url));

// نفس قاعدة التنضيف اللي في التطبيق (src/jobs.ts): الملاحظات الداخلية بتتشال
// من الملف نفسه كمان، مش بس وقت العرض.
const INTERNAL_NOTE = /^(تاريخ (الإعلان )?تقديري|المصدر\s*:|مراجعة\s|تنبيه\s*[:،]|محتاج تأكيد|مش متأكد|غير متأكد|إعلان قديم|ملاحظة\s*:|نفس الرقم|الرقم ده بيظهر|تاريخ المنشور)/i;
function cleanNotes(value) {
    const keep = String(value || '')
        .split(/\s+—\s+|(?<=[.!؟])\s+/)
        .map((part) => part.trim())
        .filter((line) => line && !INTERNAL_NOTE.test(line));
    let text = keep.join(' ').trim();
    const cut = text.search(/(?:^|\s)(المصدر\s*:|تاريخ\s+(?:الإعلان\s+)?تقديري|مراجعة\s|تنبيه\s*[:،]|محتاج تأكيد|مش متأكد|غير متأكد|نُشر\s+\d)/);
    if (cut > 0) {
        const head = text.slice(0, cut).trim().replace(/[—\-،,؛;:]\s*$/, '').trim();
        if (head.length >= 20) text = head;
    }
    return text;
}

const raw = JSON.parse(readFileSync(LIST, 'utf8'));
const jobs = Array.isArray(raw) ? raw : raw.jobs || [];
const details = {};
// وظيفة تواصلها الوحيد مكتوب جوه نص الإعلان (رقم/إيميل/لينك) بنسيب نصها في
// القايمة: من غير كده كانت هتختفي لأن مفيش وسيلة تقديم ظاهرة.
const contactElsewhere = (job) => {
    const contact = String(job.contact || '');
    return Boolean(job.phone || job.email || job.sourceUrl) || /https?:\/\//.test(contact) || /\d{7,}/.test(contact) || /[\w.\-+]+@[\w.\-]+\.\w+/.test(contact);
};
const slim = jobs.map((rawJob) => {
    // الملف نفسه بيتكتب نضيف: أي وظيفة بنسيب نصها في القايمة بيتنضف هنا كمان.
    const job = rawJob.req ? { ...rawJob, req: cleanNotes(rawJob.req) || rawJob.req } : rawJob;
    // مفتاح التفاصيل لازم يطابق job.id اللي التطبيق بيستخدمه (emp-…).
    const raw = String(job.id || job.ref || '');
    const id = raw.startsWith('emp-') ? raw : raw ? `emp-${raw}` : '';
    if (!id || !job.req) return job;
    if (!contactElsewhere(job)) return job;
    // إعلان كاتب «آخر ميعاد للتقديم» بنسيب نصه: القفل التلقائي بيقرا الميعاد من
    // نص الإعلان نفسه، وشيله كان هيرجّع إعلانات منتهية للقايمة.
    if (/آخر\s*(ميعاد|موعد)/.test(String(job.req))) return job;
    const clean = cleanNotes(job.req);
    if (!clean) return job;
    details[id] = { req: clean };
    return { ...job, req: '' };
});

const out = Array.isArray(raw) ? slim : { ...raw, jobs: slim };
writeFileSync(LIST, JSON.stringify(out));
// ملف صغير لأول شاشة: أول ٤٠ وظيفة بس بنفس ترتيب التطبيق (الأحدث الأول)،
// عشان التطبيق يرسم كروت على طول من غير ما ينزّل القايمة كلها.
const stamp = (job) => String(job.posted || job.date || '').slice(0, 10);
const first = [...slim].sort((a, b) => (stamp(a) < stamp(b) ? 1 : stamp(a) > stamp(b) ? -1 : 0)).slice(0, 40);
writeFileSync(FIRST, JSON.stringify({ jobs: first }));
writeFileSync(DETAIL, JSON.stringify({ jobs: details }));

const before = JSON.stringify(raw).length;
const after = JSON.stringify(out).length;
const detailSize = JSON.stringify({ jobs: details }).length;
console.log(`jobs-first: ${Math.round(JSON.stringify({ jobs: first }).length / 1024)}KB (${first.length} وظيفة)`);
console.log(`split-jobs: ${jobs.length} وظيفة — القايمة ${Math.round(before / 1024)}KB ← ${Math.round(after / 1024)}KB، التفاصيل ${Math.round(detailSize / 1024)}KB`);
