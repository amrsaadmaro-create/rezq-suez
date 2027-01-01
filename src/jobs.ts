import { useSyncExternalStore } from 'react';

// مناطق السويس اللي التطبيق بيفلتر بيها. الترتيب هنا هو ترتيب ظهورها في الفلتر.
export const AREA_LIST = ['السويس', 'العين السخنة', 'الأدبية', 'رأس سدر', 'الأربعين', 'عتاقة', 'فيصل', 'الجناين'] as const;

// وظايف الإعلان مش كاتب مكانها: بتظهر عادي في «الكل» وتحت فلتر لوحده،
// بدل ما تتشال من التطبيق.
export const PLACE_UNKNOWN = 'مكان غير مذكور';
// خيارات فلتر المنطقة: المناطق الحقيقية + اللي مكانه غير مذكور.
export const AREA_FILTERS: string[] = [...AREA_LIST, PLACE_UNKNOWN];

// اسم المنطقة بقى «العين السخنة». أي صف قديم مكتوب فيه «السخنة» بيتحسب عليها،
// عشان الوظايف القديمة ما تضيعش والعدد الكلي ما يقلّش.
// الشيت بيكتب المكان بأشكال مختلفة: «السويس» أو «السويس — الملاحة» أو
// «عتاقة / الأدبية». قبل كده أي شكل مش مطابق حرفيًا كان بيتحسب «مكان غير مذكور»،
// فكانت وظايف كتير بتغيب عن فلتر منطقتها وهي مكانها معروف في الإعلان.
// دلوقتي بنطلّع من النص كل منطقة معروفة، والوظيفة بتظهر تحت كل منطقة اتذكرت.
export function normalizeAreas(value: string): string[] {
    const text = String(value || '').trim();
    if (!text) return [PLACE_UNKNOWN];
    const hits: { area: string; at: number }[] = [];
    for (const area of AREA_LIST) {
        const at = text.indexOf(area);
        if (at >= 0) hits.push({ area, at });
    }
    if (hits.length > 0) {
        hits.sort((a, b) => a.at - b.at);
        return hits.map((hit) => hit.area);
    }
    // الاسم القديم «السخنة» لوحده (من غير «العين»).
    if (/السخنة/.test(text)) return ['العين السخنة'];
    return [PLACE_UNKNOWN];
}

export function normalizeArea(value: string): string {
    return normalizeAreas(value)[0] || PLACE_UNKNOWN;
}

// مجالات الشغل اللي الشركة بتختار منها وقت النشر، والفلتر بيعرضها كلها
// حتى اللي مفيهاش وظايف دلوقتي.
export const FIELD_LIST = [
    'أمن',
    'محاسبة ومالية',
    'مبيعات',
    'ضيافة ومطاعم',
    'إنتاج وتشغيل',
    'جودة',
    'مشتريات ومخازن',
    'لوجستيات وتخليص',
    'سلامة وصحة مهنية',
    'هندسة',
    'فني',
    'قيادة وتوصيل',
    'حرف وصناعة',
    'خياطة وغزل',
    'مقاولات',
    'تعليم',
    'صحة',
    'موارد بشرية',
    'برمجة وشبكات',
    'إداري/إدارة',
    'صيانة',
    'خدمات ومعاونة',
    'تجارة تجزئة',
    'خدمة عملاء',
    'صيدلة',
];

// المجالات المتقاربة اللي الشيت بيسمّيها بأسماء مختلفة بتتوحّد في مجال واحد،
// عشان الفلتر يبقى قايمة واحدة مفهومة بدل ٣١ اسم متكرر.
export const FIELD_MERGE: Record<string, string> = {
    'تعليم وتدريب': 'تعليم',
    'ضيافة وإدارة': 'ضيافة ومطاعم',
    'فني': 'صيانة',
    'تسويق ومبيعات': 'مبيعات',
    'لوجستيات وسلاسل إمداد': 'لوجستيات وتخليص',
    'ملاحة وشحن': 'لوجستيات وتخليص',
    'مشتريات ولوجستيات': 'مشتريات ومخازن',
    'إداري وجودة': 'إداري/إدارة',
    'إدارة فروع / تجزئة': 'تجارة تجزئة',
    'توصيل وخدمات': 'خدمات ومعاونة',
    'رعاية بيطرية': 'صحة',
};

// اسم المجال النهائي: البيانات والفلتر والفورمات كلهم بيمشوا على نفس الاسم.
export function normalizeField(value: string): string {
    const text = String(value || '').trim();
    if (!text) return 'غير محدد';
    return FIELD_MERGE[text] || text;
}
export type Area = (typeof AREA_LIST)[number] | typeof PLACE_UNKNOWN;
export type Edu = 'مؤهل عالي' | 'مؤهل متوسط' | 'غير محدد';

export type Job = {
    id: string;
    title: string;
    company: string;
    areas: Area[];
    category: string;
    salary: string;
    salaryKnown: boolean;
    req: string;
    edu: Edu;
    apply: string;
    applyEmail?: string;
    posted: string;
    postedLabel: string;
    sourceName: string;
    // لينك الإعلان الأصلي اختياري: وظايف كتير في الشيت ملهاش لينك، ومينفعش
    // تتشال عشان كده. لو موجود لازم يكون http(s) وبيتعرض كشيب.
    sourceUrl?: string;
    cta: string;
    openings?: number;
    // حالة الإعلان بعد آخر تحقق. الفاضي معناه مفتوح. اللي بيتأكد إن الإعلان اتقفل
    // أو اتشغل بيتكتب فيه 'closed' فيختفي زرار التقديم ويظهر إنه مقفول.
    status?: 'open' | 'closed';
    // المكان زي ما هو مكتوب في الإعلان (مثلاً «المنطقة الحرة» أو «السويس — الملاحة
    // الجديدة»)، عشان صفحة الوظيفة تعرض التفصيل مش بس المنطقة.
    placeText?: string;
    // تاريخ التحقق لو المصدر مفتحش في آخر مرة: الوظيفة بتفضل زي ما هي بتاريخها
    // القديم بدل ما نكتب إننا تحققنا منها وإحنا ما شفناهاش.
    checkedLabel?: string;
    checkedIso?: string;
    // ملاحظات المراجعة الداخلية (تاريخ تقديري، المصدر، تحقق). مبتتعرضش للمستخدم.
    notes?: string;
    // آخر ميعاد للتقديم اللي الإعلان نفسه كاتبه (ISO) لو موجود.
    deadline?: string;
    // الوظايف اللي مصدرها شيت الشركات نفسه: مفيش صفحة إعلان عامة نبعتها للناس،
    // فبنخفي لينك المصدر بدل ما نوديهم على شيت مش متاح لهم.
    sourceIsSheet?: boolean;
};

// مفيش تاريخ تحقق عام ثابت: كل وظيفة ليها تاريخها لو الشيت قاله، وإلا بنسيب
// الخانة فاضية بدل ما نكتب تاريخ قديم كأنه لسه حقيقي.

// اللينك اللي ينفع يتعرض للمستخدم: لينك الإعلان الأصلي بس. لو الصف مفيهوش
// لينك، بنرجّع نص فاضي — لينك الشيت الخاص مش بيتعرض ولا بيتفتح للناس.
export function publicSource(job: { sourceUrl?: string; sourceIsSheet?: boolean }) {
    const url = String(job.sourceUrl || '');
    if (job.sourceIsSheet) return '';
    return /^https?:\/\//.test(url) ? url : '';
}

// تاريخ آخر تحقق لكل وظيفة: تاريخها الخاص لو موجود، وإلا تاريخ آخر مرة اتفتح فيها الكل.
export function checkedOf(job: Job) {
    return { label: job.checkedLabel || '', iso: job.checkedIso || '' };
}

// القايمة اللي كانت مكتوبة في الكود (١٦ وظيفة) اتشالت خلاص: الشيت بقى المصدر
// الوحيد للوظايف، والتطبيق بيقرا من jobs.json اللي بيتولد من الشيت. مفيش أي
// وظيفة مكتوبة هنا، عشان العدد على الموقع يبقى هو عدد صفوف «منشورة» بالظبط.
export const jobs: Job[] = [];

// ---------- الوظايف اللي بتتحدّث كل يوم ----------
// التطبيق بيقرا approved-jobs.json وقت الفتح (جنب index.html) وبيضيفه على
// القايمة اللي فوق. كده الخط اليومي بيضيف الجديد ويجدّد المفتوح من غير بناء.
// الراتب على الكارت بيتكتب مختصر («25,000 – 35,000 ج.م») عشان يبان كامل في سطرين.
export function shortSalary(value: string) {
    const text = String(value || '').trim();
    if (!text) return text;
    return text
        .replace(/\s+إلى\s+/g, ' – ')
        .replace(/\s*جنيه\s*/g, ' ج.م ')
        .replace(/\s+/g, ' ')
        .trim();
}

export const STALE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function areaText(job: Job) {
    return job.areas.join(' · ');
}

// عمر الإعلان بالأيام من تاريخ نشره.
export function postedAgeDays(job: Job, today = new Date()) {
    const at = Date.parse(`${job.posted}T00:00:00`);
    if (!Number.isFinite(at)) return 0;
    return Math.floor((today.getTime() - at) / DAY_MS);
}

// الوظيفة مابتتشالش من التطبيق بمجرد إن عمرها زاد: الشيت هو اللي بيقرر إذا كانت
// «منشورة» ولا «مقفولة» (والإغلاق بيحصل بدليل بس). الدالة دي بتفضل للتقارير
// والشارة، مش للفلترة.
export function isExpired(job: Job, today = new Date()) {
    return postedAgeDays(job, today) > STALE_DAYS;
}

const EDU_VALUES = ['مؤهل عالي', 'مؤهل متوسط', 'غير محدد'];

// أي وظيفة جاية من الملف لازم تكون كاملة ومصدرها موجود، وإلا بتترمي. ده اللي
// بيمنع وظيفة مخترعة أو ناقصة إنها تظهر للناس.
export function isCompleteJob(value: any): value is Job {
    if (!value || typeof value !== 'object') return false;
    // الأساس اللي أي إعلان لازم يكون فيه: رقم، عنوان، شركة، تصنيف، مرتب (ولو
    // «غير مذكور»)، شروط، تاريخ نشر، واسم المصدر. «طريقة التقديم» و«الزرار»
    // مش إجباريين، ولينك الإعلان الأصلي اختياري كمان.
    // نص الإعلان (req) مش من الأساسيات: بيتحمّل لوحده عند فتح الوظيفة، ومينفعش
    // غيابه يخلي وظيفة كاملة تختفي من القايمة.
    const text = ['id', 'title', 'company', 'category', 'salary', 'posted', 'postedLabel', 'sourceName'];
    for (const key of text) {
        if (typeof value[key] !== 'string' || !value[key].trim()) return false;
    }
    if (!Array.isArray(value.areas) || value.areas.length === 0) return false;
    if (!value.areas.every((area: string) => AREA_FILTERS.includes(area))) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value.posted)) return false;
    // لينك الإعلان اختياري، لكن لو موجود لازم يكون لينك حقيقي http(s).
    if (value.sourceUrl !== undefined && value.sourceUrl !== null && String(value.sourceUrl).trim() !== '') {
        if (!/^https?:\/\//.test(String(value.sourceUrl))) return false;
    }
    if (typeof value.salaryKnown !== 'boolean') return false;
    if (!EDU_VALUES.includes(value.edu)) return false;
    if (value.status && value.status !== 'open' && value.status !== 'closed') return false;
    return true;
}

function mergeJobs(base: Job[], extra: Job[]): Job[] {
    const byId = new Map<string, Job>();
    for (const job of base) byId.set(job.id, job);
    for (const job of extra) byId.set(job.id, job);
    return Array.from(byId.values());
}

// أول ٢٠ وظيفة بتبقى مكتوبة جوه الـHTML نفسه (jobs-first-data) ومعاها أرقام
// الشاشة الأولى (إجمالي الوظايف وعدّ كل مجال ومنطقة)، عشان أول رسم في رياكت
// يطلع زي الـHTML اللي المستخدم شافه بالظبط — مفيش قفزة ولا إعادة رسم — من
// غير ما القايمة الكاملة (٢٤٠ كيلو) تنزل الأول.
export type BootMeta = {
    total: number;
    fields: Record<string, number>;
    areas: Record<string, number>;
    lastUpdate?: string;
    // وقت آخر تحديث حقيقي للبيانات (من ملف الوظايف نفسه)، عشان التطبيق
    // يقول «آخر تحديث من ساعة» بدل ما يدّعي إن البيانات لسه طالعة دلوقتي.
    savedAt?: string;
};

let bootMeta: BootMeta | null = null;

// الأرقام دي بتتحسب من القايمة الكاملة وقت البناء وبتتكتب مع أول ٢٠ وظيفة.
// التطبيق بيستخدمها لحد ما القايمة الكاملة توصل، وبعدها بيحسب بنفسه.
export function getBootMeta(): BootMeta | null {
    return bootMeta;
}

function readBootMeta(data: any): BootMeta | null {
    const meta = data && data.meta;
    if (!meta || typeof meta !== 'object') return null;
    const total = Number(meta.total);
    if (!Number.isFinite(total) || total <= 0) return null;
    const fields: Record<string, number> = {};
    const areas: Record<string, number> = {};
    for (const [key, value] of Object.entries(meta.fields || {})) {
        const count = Number(value);
        if (Number.isFinite(count) && count > 0) fields[key] = count;
    }
    for (const [key, value] of Object.entries(meta.areas || {})) {
        const count = Number(value);
        if (Number.isFinite(count) && count > 0) areas[key] = count;
    }
    const savedAt = typeof (data && data.savedAt) === 'string' ? String(data.savedAt) : undefined;
    return { total, fields, areas, lastUpdate: typeof meta.lastUpdate === 'string' ? meta.lastUpdate : undefined, savedAt };
}

function inlineFirstJobs(): Job[] {
    if (typeof document === 'undefined') return [];
    try {
        const el = document.getElementById('jobs-first-data');
        if (!el || !el.textContent) return [];
        const data = JSON.parse(el.textContent);
        const rows = Array.isArray(data) ? data : data && Array.isArray(data.jobs) ? data.jobs : [];
        const mapped = rows.map((row: any) => mapSheetJob(row)).filter((job): job is Job => !!job && isCompleteJob(job));
        // الأرقام بتتقرا بس لو فيه وظايف فعلًا اتقرأت من نفس البلوك.
        if (mapped.length > 0) bootMeta = readBootMeta(data);
        return mapped;
    } catch {
        return [];
    }
}

const seeded = inlineFirstJobs();
// لو البيانات كانت جوه الـHTML، أول رسم بيبقى كامل من غير أي انتظار.
export const inlineSeeded = seeded.length > 0;
let current: Job[] = mergeJobs(jobs, seeded);
let version = 0;
const listeners = new Set<() => void>();

export function getJobs() {
    return current;
}

export function subscribeJobs(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function publish(next: Job[]) {
    current = next;
    version += 1;
    listeners.forEach((listener) => listener());
}

// بتتنادى مرة واحدة وقت فتح التطبيق. لو الملف مش موجود أو فيه غلط، التطبيق
// بيفضل على القايمة المكتوبة في الكود ومش بيقف.
let lastLoadedAt: Date | null = null;

export function getLastLoadedAt() {
    return lastLoadedAt;
}

export async function loadApprovedJobs(): Promise<number> {
    if (typeof fetch !== 'function' || typeof document === 'undefined') return 0;
    try {
        const url = new URL('approved-jobs.json', document.baseURI).toString();
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) return 0;
        const list = await response.json();
        if (!Array.isArray(list)) return 0;
        const valid = list.filter(isCompleteJob);
        // بنضيف على اللي عندنا بالفعل، مش بنستبدله: قبل كده كان بيرجّع القايمة
        // لأساسها (16) لو قراية الشيت فشلت بعد ما الوظايف ظهرت.
        publish(mergeJobs(current, valid));
        lastLoadedAt = new Date();
        return valid.length;
    } catch {
        return 0;
    }
}

// أول شاشة: بنقرا ملف صغير فيه أول ٤٠ وظيفة، ونعرضه على طول، والقايمة الكاملة
// بتتجاب بعد كده في الخلفية. لو الملف مش موجود أو فاضي، التطبيق بيرجع للملف
// الكامل زي الأول (fallback) — مفيش شاشة فاضية في أي حالة.
export async function loadFirstJobs(): Promise<number> {
    if (typeof fetch !== 'function' || typeof document === 'undefined') return 0;
    try {
        const url = new URL('jobs-first.json', document.baseURI).toString();
        const response = await fetch(url, { cache: 'no-cache' });
        if (!response.ok) return 0;
        const data = await response.json();
        const rows = Array.isArray(data) ? data : data && Array.isArray(data.jobs) ? data.jobs : null;
        if (!rows || rows.length === 0) return 0;
        const mapped = rows.map((row: any) => mapSheetJob(row)).filter((job): job is Job => !!job && isCompleteJob(job));
        if (mapped.length === 0) return 0;
        publish(mergeJobs(current, mapped));
        return mapped.length;
    } catch {
        return 0;
    }
}

export function useJobs(): Job[] {
    useSyncExternalStore(subscribeJobs, () => version, () => version);
    return current;
}


// فئات الراتب: اختيار من قايمة بدل كتابة رقم حر.
export const SALARY_BANDS = [
    'أقل من 5,000',
    '5,000 - 8,000',
    '8,000 - 12,000',
    '12,000 - 20,000',
    'أكثر من 20,000',
];

// أقل رقم في كل فئة، عشان المطابقة والفلترة.
export function salaryFloor(band: string) {
    const numbers = String(band || '').match(/[0-9][0-9,]*/g);
    if (!numbers) return 0;
    return Number(numbers[0].replace(/,/g, '')) || 0;
}

function monthLabel(date: string) {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const parts = date.split('-');
    const month = Number(parts[1]) - 1;
    if (month < 0 || month > 11) return date;
    return `${Number(parts[2])} ${months[month]} ${parts[0]}`;
}

// أرقام عربية/فارسية بتتحول لإنجليزي، والمسافات والشرط اللي بين أرقام الرقم
// الواحد بتتشال، عشان «0101 234 5678» و«٠١٠١٢٣٤٥٦٧٨» يتقروا زي «01012345678».
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toAsciiDigits(value: string) {
    return String(value || '')
        .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
        .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

// أول رقم موبايل مصري في نص. بيقبل الرقم من غير الصفر اللي في الأول
// (١٠٢٨٢٣٧٤٣٩) ويرجّعه كامل بـ ٠١، وبيرجّع أول رقم لو فيه أكتر من رقم.
export function findPhone(text: string) {
    const flat = toAsciiDigits(text).replace(/(\d)[\s\u00A0\-–—]+(?=\d)/g, '$1');
    const found = (flat.match(/0?1[0125]\d{8}/) || [''])[0];
    if (!found) return '';
    return found.length === 10 ? `0${found}` : found;
}

// ملاحظات داخلية بتتكتب في «الشروط» وقت المراجعة (تاريخ تقديري، المصدر،
// مراجعات التحقق). المستخدم مالوش دعوة بيها: بتتشال من النص اللي بيتعرض
// وبتتحفظ في خانة لوحدها للتقارير بس.
const INTERNAL_NOTE = /^(تاريخ (الإعلان )?تقديري|المصدر\s*:|مراجعة\s|تنبيه\s*[:،]|محتاج تأكيد|مش متأكد|غير متأكد|إعلان قديم|ملاحظة\s*:|نفس الرقم|الرقم ده بيظهر|تاريخ المنشور)/i;

export function splitInternalNotes(value: string) {
    // بنقطّع على « — » وعلى نهاية الجملة، لأن الملاحظات الداخلية بتيجي كمان بعد
    // نقطة («… . المصدر: قناة تليجرام»).
    const parts = String(value || '').split(/\s+—\s+|(?<=[.!؟])\s+/);
    const keep: string[] = [];
    const notes: string[] = [];
    for (const part of parts) {
        const line = part.trim();
        if (!line) continue;
        if (INTERNAL_NOTE.test(line)) notes.push(line);
        else keep.push(line);
    }
    let text = keep.join(' — ').trim();
    // أي علامة داخلية جوه الجملة نفسها (من غير فاصل) بتقطع النص عندها.
    const cut = text.search(/(?:^|\s)(المصدر\s*:|تاريخ\s+(?:الإعلان\s+)?تقديري|مراجعة\s|تنبيه\s*[:،]|محتاج تأكيد|مش متأكد|غير متأكد|نُشر\s+\d)/);
    if (cut > 0) {
        const head = text.slice(0, cut).trim().replace(/[—\-،,؛;:]\s*$/, '').trim();
        // لو القطع هيسيب نص قصير أوي، منقصّش: الأفضل نص كامل من غير تنضيف جزئي.
        if (head.length >= 20) {
            notes.push(text.slice(cut).trim());
            text = head;
        }
    }
    return { text, notes: notes.join(' — ').trim() };
}

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const foldMonth = (value: string) => String(value || '').replace(/[أإآ]/g, 'ا').trim();

// آخر ميعاد للتقديم لو الإعلان كاتبه («آخر ميعاد للتقديم: 27 ديسمبر 2026»).
export function deadlineOf(value: string) {
    const text = toAsciiDigits(value);
    const match = text.match(/(?:آخر|اخر)\s*(?:ميعاد|موعد)\s*(?:للتقديم|للتقديم)?\s*[:\-–—]?\s*(\d{1,2})\s*([\u0600-\u06FF]+)\s*(\d{4})/);
    if (!match) return '';
    const day = Number(match[1]);
    const wanted = foldMonth(match[2]);
    const month = AR_MONTHS.findIndex((name) => wanted.startsWith(foldMonth(name).slice(0, 4)));
    if (month < 0 || day < 1 || day > 31) return '';
    return `${match[3]}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayIso(now = new Date()) {
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

export function mapSheetJob(row: any, when?: Date): Job | null {
    // بنتنادى من rows.map، فالوسيط التاني ممكن يكون رقم العنصر مش تاريخ.
    const today = when instanceof Date ? when : new Date();
    const title = String(row.title || '').trim();
    const company = String(row.company || '').trim();
    if (!title || !company) return null;
    // المكان: أي قيمة مش من مناطق السويس بتتحسب «مكان غير مذكور» بدل ما الوظيفة
    // تتشال. الوظيفة نفسها متتحذفش أبدًا بسبب المكان.
    const rawPlace = String(row.place || '').trim();
    const place = normalizeArea(rawPlace);
    // تاريخ النشر الحقيقي للإعلان لو موجود، وإلا تاريخ الإضافة.
    const rawDate = String(row.posted || row.date || '');
    // طريقة التقديم بتتقرا من كل خانات الصف: خانة التواصل، الموبايل، الإيميل،
    // وكمان الشروط (كتير من الصفوف بيحطوا «التقديم: …» جوه الشروط). من غير كده
    // كان الزرار بيطلع من غير أي طريقة تقديم.
    const rowPhone = String(row.phone || '').trim();
    const rowEmail = String(row.email || '').trim();
    const rowContact = String(row.contact || '').trim();
    const reqText = String(row.req || '').trim();
    const haystack = [rowContact, rowPhone, rowEmail, reqText].join(' \n ');
    const emailFound = rowEmail || (haystack.match(/[\w.\-+]+@[\w.\-]+\.\w+/) || [''])[0];
    // الرقم بيتقرا من كل خانة، وبيقبل الرقم من غير صفر أو مكتوب بمسافات/شرط.
    const phoneFound = findPhone(rowPhone) || findPhone(rowContact) || findPhone(reqText);
    // اللينك ممكن يكون مدفون جوه خانة التواصل («لينك فرصنا: https://…»)،
    // فبنشيل علامات الترقيم اللي بتلزق في آخره.
    const urlFound = ((haystack.match(/https?:\/\/[^\s،]+/) || [''])[0] || '').replace(/[.,،؛;:)\]]+$/, '');
    const applyInReq = (reqText.match(/التقديم\s*:\s*([^—\n]+)/) || ['', ''])[1].trim();
    // خانة التواصل لو مكتوب فيها «غير مذكور» بتتحسب فاضية، وبندوّر في الشروط.
    const contactText = /^(غير مذكور|مفيش|-|—|لا يوجد|\.)$/i.test(rowContact) ? '' : rowContact;
    const applyLine = phoneFound
        ? `كلّم الشركة على ${phoneFound}`
        : emailFound
            ? `ابعت السيرة على ${emailFound}`
            : contactText || applyInReq || 'من التطبيق';
    // أي وظيفة مفيهاش أي وسيلة تواصل (رقم/إيميل/لينك) مبتظهرش خالص، حتى لو
    // حالتها «منشورة» في الشيت: إعلان المستخدم مش قادر يقدّم عليه مش فايدة.
    if (!phoneFound && !emailFound && !urlFound) return null;
    const iso = /^\d{4}-\d{2}-\d{2}/.test(rawDate) ? rawDate.slice(0, 10) : '';
    if (!iso) return null;
    // الإعلان بيتقفل لما ميعاد التقديم يعدّي، أو لما يعدّي عليه أكتر من شهر
    // من غير أي جديد (قاعدة عمرو). المقفول بيختفي من القوايم والعدادات.
    const deadline = deadlineOf(reqText);
    const ageDays = Math.floor((today.getTime() - Date.parse(`${iso}T00:00:00`)) / 86400000);
    const isClosed = (deadline !== '' && deadline < todayIso(today)) || ageDays > STALE_DAYS;
    // نص الشروط اللي المستخدم بيشوفه من غير ملاحظاتنا الداخلية.
    const cleaned = splitInternalNotes(reqText);
    const salary = String(row.salary || '').trim() || 'غير مذكور';
    return {
        id: 'emp-' + (String(row.ref || '').trim() || `${company}-${title}-${iso}`),
        title,
        company,
        areas: normalizeAreas(rawPlace) as Area[],
        placeText: rawPlace && !/^(غير مذكور|مفيش|-|—|لا يوجد|\.)$/i.test(rawPlace) ? rawPlace : undefined,
        category: normalizeField(row.category),
        salary,
        salaryKnown: /[0-9]/.test(salary),
        req: cleaned.text || 'الشروط مش مكتوبة في الإعلان — اسأل الشركة في المقابلة.',
        notes: cleaned.notes || undefined,
        deadline: deadline || undefined,
        edu: 'غير محدد',
        apply: applyLine,
        // الواتساب أسهل على الموبايل، فلو الصف فيه رقم وإيميل مع بعض بنقدّم
        // الرقم، والإيميل بيفضل مكتوب في نص الإعلان.
        applyEmail: phoneFound ? undefined : emailFound || undefined,
        posted: iso,
        postedLabel: monthLabel(iso),
        sourceName: urlFound ? 'صفحة الإعلان' : 'صفحة الشركات في رزق السوايسة',
        // لينك الإعلان لو موجود في الصف؛ وإلا الشيت نفسه (ومش بنعرضه للناس).
        sourceUrl: urlFound || undefined,
        cta: urlFound ? 'افتح الإعلان' : 'قدّم من التطبيق',
        status: isClosed ? 'closed' : 'open',
        sourceIsSheet: !urlFound,
    };
}

// بيعدّ الوظايف الجديدة اللي لسه مش في القايمة، من غير ما يعرضها. التحديث
// التلقائي في الخلفية بيستخدمها عشان ما يقلبش القايمة تحت إيد المستخدم.
// نص الإعلان الكامل مش في ملف القايمة: بيتحمّل مرة واحدة عند فتح وظيفة أو
// أول بحث، وبيتدمج في الوظايف اللي عندنا. كده أول فتح للتطبيق بينزل نص الحجم.
let detailsPromise: Promise<number> | null = null;

export function loadJobDetails(): Promise<number> {
    if (detailsPromise) return detailsPromise;
    detailsPromise = (async () => {
        if (typeof fetch !== 'function' || typeof document === 'undefined') return 0;
        try {
            const url = new URL('jobs-detail.json', document.baseURI).toString();
            const response = await fetch(url);
            if (!response.ok) return 0;
            const data = await response.json();
            const map = (data && data.jobs) || data || {};
            let patched = 0;
            const fallback = 'الشروط مش مكتوبة في الإعلان — اسأل الشركة في المقابلة.';
            const next = current.map((job) => {
                const extra = map[job.id];
                if (!extra || !extra.req) return job;
                // النص الافتراضي مش نص حقيقي: بنستبدله بأول ما التفاصيل توصل.
                if (job.req && job.req !== fallback) return job;
                // نفس تنضيف الملاحظات الداخلية بالظبط: النص الجاي من الملف الخام
                // بيتنضف هنا كمان، عشان أي «المصدر:» أو «تقديري» ما توصلش للمستخدم.
                const clean = splitInternalNotes(String(extra.req));
                patched += 1;
                return { ...job, req: clean.text || fallback, notes: clean.notes || job.notes };
            });
            if (patched > 0) publish(next);
            return patched;
        } catch {
            return 0;
        }
    })();
    return detailsPromise;
}

export function previewSheetJobs(rows: any[]): number {
    const mapped = rows.map(mapSheetJob).filter((job): job is Job => !!job && isCompleteJob(job));
    const known = new Set(current.map((job) => job.id));
    let fresh = 0;
    for (const job of mapped) {
        if (!known.has(job.id)) fresh += 1;
    }
    return fresh;
}

// الوظايف اللي جاية من الملف/الشيت هي الحقيقة: كل قراءة بتستبدل اللي جاي من
// نفس المصدر قبل كده، مش بتضيف عليه. كده الوظيفة اللي بتتشال من الشيت أو تعدّي
// ٣٠ يوم بتختفي من التطبيق فعلًا، حتى على جهاز كان شايفها قبل كده.
// اللي مش جاي من المصدر ده (الوظايف المكتوبة في الكود، والمعتمدة في
// approved-jobs.json) بيفضل زي ما هو.
let sheetJobIds = new Set<string>();

export function replaceSheetJobs(rows: any[]): number {
    const mapped = rows.map(mapSheetJob).filter((job): job is Job => !!job && isCompleteJob(job));
    if (mapped.length === 0) return 0;
    const fresh = new Map<string, Job>();
    for (const job of mapped) fresh.set(job.id, job);
    const kept = current.filter((job) => !sheetJobIds.has(job.id));
    sheetJobIds = new Set(fresh.keys());
    publish(mergeJobs(kept, Array.from(fresh.values())));
    return mapped.length;
}


// خط البناء بياخد من التطبيق نفسه أول ٢٠ وظيفة والأرقام اللي بتتعرض، بدل ما
// سكربت تاني يكرّر منطق الترتيب والعدّ ويطلع أرقام مختلفة عن الشاشة. بيتفعّل
// ببارامتر في اللينك وقت التوليد بس، ومش بيعمل أي حاجة في الاستخدام العادي.
if (typeof window !== 'undefined' && typeof window.location !== 'undefined' && /[?&]rezq-boot=1(?:&|$)/.test(window.location.search)) {
    (window as unknown as { __rezqBoot?: () => unknown }).__rezqBoot = () => {
        const open = current.filter((job) => job.status !== 'closed');
        const ordered = [...open].sort((a, b) => (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0));
        const fields: Record<string, number> = {};
        const areas: Record<string, number> = {};
        for (const job of open) {
            fields[job.category] = (fields[job.category] || 0) + 1;
            for (const name of job.areas) areas[name] = (areas[name] || 0) + 1;
        }
        return {
            total: open.length,
            fields,
            areas,
            jobs: ordered.slice(0, 20).map((job) => ({
                ref: job.id.replace(/^emp-/, ''),
                company: job.company,
                title: job.title,
                place: job.placeText || job.areas[0] || '',
                salary: job.salary,
                req: job.req,
                date: job.posted,
                posted: job.posted,
                category: job.category,
                contact: job.apply,
                phone: '',
                email: job.applyEmail || '',
            })),
        };
    };
}
