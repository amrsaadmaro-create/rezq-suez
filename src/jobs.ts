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
export function normalizeArea(value: string): string {
    const text = String(value || '').trim();
    if (!text) return PLACE_UNKNOWN;
    if (/السخنة/.test(text)) return 'العين السخنة';
    return (AREA_LIST as readonly string[]).includes(text) ? text : PLACE_UNKNOWN;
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
];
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
    // الوظايف اللي مصدرها شيت الشركات نفسه: مفيش صفحة إعلان عامة نبعتها للناس،
    // فبنخفي لينك المصدر بدل ما نوديهم على شيت مش متاح لهم.
    sourceIsSheet?: boolean;
};

export const CHECKED = '20 ديسمبر 2026';
export const CHECKED_ISO = '2026-12-20';

// اللينك اللي ينفع يتعرض للمستخدم: لينك الإعلان الأصلي بس. لو الصف مفيهوش
// لينك، بنرجّع نص فاضي — لينك الشيت الخاص مش بيتعرض ولا بيتفتح للناس.
export function publicSource(job: { sourceUrl?: string; sourceIsSheet?: boolean }) {
    const url = String(job.sourceUrl || '');
    if (job.sourceIsSheet) return '';
    return /^https?:\/\//.test(url) ? url : '';
}

// تاريخ آخر تحقق لكل وظيفة: تاريخها الخاص لو موجود، وإلا تاريخ آخر مرة اتفتح فيها الكل.
export function checkedOf(job: Job) {
    return { label: job.checkedLabel || CHECKED, iso: job.checkedIso || CHECKED_ISO };
}

export const jobs: Job[] = [
    {
        id: 'dp-sokhna-accountant',
        title: 'محاسب',
        company: 'موانئ دبي العالمية (DP World)',
        areas: ['العين السخنة', 'عتاقة'],
        category: 'محاسبة ومالية',
        salary: 'غير مذكور (قابل للتفاوض)',
        salaryKnown: false,
        req: 'بكالوريوس تجارة أو تمويل، وخبرة من سنة لسنتين في الحسابات، ويفضل في شركات شحن أو لوجستيات. الشغل من المقر في مجمع دي بي ورلد السخنة اللوجستي بمنطقة عتاقة.',
        edu: 'مؤهل عالي',
        apply: 'قدّم من صفحة الإعلان على إيجينكس',
        posted: '2026-12-10',
        postedLabel: '10 ديسمبر 2026',
        sourceName: 'إيجينكس',
        sourceUrl: 'https://egyincs.com/opportunities/dp-world-accountant-job/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'tg-diesel-sales',
        title: 'موظفة سيلز',
        company: 'Diesel Supplements',
        areas: ['السويس'],
        category: 'مبيعات',
        salary: '3,000 جنيه + بونص 2,500 (الإجمالي 5,500)',
        salaryKnown: true,
        req: 'بنت، وشاطرة في السيلز والإقناع، وتعرف تعمل وجبات هيلثي، والسكن قريب من كورنيش السويس القديم.',
        edu: 'غير محدد',
        apply: 'كلّم المتجر على واتساب 01551433693',
        posted: '2026-12-10',
        postedLabel: '10 ديسمبر 2026',
        sourceName: 'تليجرام — بنساعد بعض',
        sourceUrl: 'https://t.me/bnsa3dba3d',
        cta: 'قناة التليجرام',
        openings: 1,
    },
    {
        id: 'tg-om-omar-kitchen',
        title: 'مساعد شيف وشيف سخن واستيور',
        company: 'مطعم أم عمر للأكل البيتي',
        areas: ['السويس'],
        category: 'ضيافة ومطاعم',
        salary: 'غير مذكور',
        salaryKnown: false,
        req: 'خبرة سابقة، ورجال فقط، والمطعم في تعاونيات الدلتا على الشارع الرئيسي.',
        edu: 'غير محدد',
        apply: 'كلّم المطعم على 01144366329',
        posted: '2026-12-11',
        postedLabel: '11 ديسمبر 2026',
        sourceName: 'تليجرام — بنساعد بعض',
        sourceUrl: 'https://t.me/bnsa3dba3d',
        cta: 'قناة التليجرام',
        openings: 4,
    },
    {
        id: 'ml-platinum-production-eng',
        title: 'مهندس إنتاج',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'إنتاج وتشغيل',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ، خبرة 4 إلى 10 سنوات، من الجنسين.',
        edu: 'مؤهل عالي',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 5,
    },
    {
        id: 'ml-platinum-qc-eng',
        title: 'مهندس مراقبة جودة',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'جودة',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ، خبرة 4 إلى 10 سنوات، من الجنسين.',
        edu: 'مؤهل عالي',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 5,
    },
    {
        id: 'ml-platinum-warehouse-manager',
        title: 'مدير مستودع',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'مشتريات ومخازن',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ أو متوسط، خبرة 4 إلى 10 سنوات.',
        edu: 'غير محدد',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 2,
    },
    {
        id: 'ml-platinum-purchasing',
        title: 'مسؤول مشتريات',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'مشتريات ومخازن',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ أو متوسط، خبرة 4 إلى 10 سنوات.',
        edu: 'غير محدد',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 2,
    },
    {
        id: 'ml-platinum-export',
        title: 'مسؤول تصدير',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'لوجستيات وتخليص',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ أو متوسط، خبرة 4 إلى 10 سنوات.',
        edu: 'غير محدد',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 2,
    },
    {
        id: 'ml-platinum-hse',
        title: 'مشرف صحة وسلامة مهنية',
        company: 'بلاتنيوم ستابيليزرس مصر',
        areas: ['عتاقة', 'الأدبية'],
        category: 'سلامة وصحة مهنية',
        salary: '25,000 إلى 35,000 جنيه',
        salaryKnown: true,
        req: 'مؤهل عالٍ أو متوسط، خبرة 4 إلى 10 سنوات.',
        edu: 'غير محدد',
        apply: 'اتصل بالشركة على 01270675351، أو قدّم في مديرية العمل بالسويس',
        posted: '2026-12-07',
        postedLabel: '7 ديسمبر',
        sourceName: 'نشرة وزارة العمل',
        sourceUrl: 'https://www.alwafd.news/6018301',
        cta: 'صفحة النشرة',
        openings: 3,
    },
    {
        id: 'ja-musandah-guard',
        title: 'موظف أمن (للمغتربين)',
        company: 'شركة مساندة للخدمات الأمنية (MUSANDAH)',
        areas: ['السويس'],
        category: 'أمن',
        salary: '10,000 جنيه',
        salaryKnown: true,
        req: 'وردية 12 ساعة، متاح للمدنيين والعسكريين. السكن و3 وجبات للمغتربين، وإجازة 5 أيام شهريا.',
        edu: 'غير محدد',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-17',
        postedLabel: '17 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/793992/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'ja-musandah-medical-complex',
        title: 'أفراد أمن (مجمع طبي)',
        company: 'شركة مساندة للخدمات الأمنية (MUSANDAH)',
        areas: ['السويس'],
        category: 'أمن',
        salary: '10,000 جنيه',
        salaryKnown: true,
        req: 'السن 21 إلى 50 سنة، دبلوم على الأقل، وموقف تجنيد واضح. 12 ساعة و25 يوم عمل، مع سكن ووجبات.',
        edu: 'مؤهل متوسط',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-09',
        postedLabel: '9 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/792274/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'ja-musandah-health-hospitals',
        title: 'أفراد أمن (مستشفيات الهيئة الصحية)',
        company: 'شركة مساندة للخدمات الأمنية (MUSANDAH)',
        areas: ['السويس'],
        category: 'أمن',
        salary: '7,500 جنيه، و9,000 للمجمع الطبي',
        salaryKnown: true,
        req: 'السن 20 إلى 50 سنة، إعدادية أو دبلوم، وموقف تجنيد واضح. مخصص لأهل السويس، 12 ساعة يوميا.',
        edu: 'مؤهل متوسط',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-09',
        postedLabel: '9 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/792201/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'ja-marasi-waiter',
        title: 'ويتر',
        company: 'مطعم مراسي بورتوفيق (أسماك)',
        areas: ['السويس'],
        category: 'ضيافة ومطاعم',
        salary: 'غير مذكور (مرتب وتبس)',
        salaryKnown: false,
        req: 'خبرة في مطاعم الأسماك، ومن سكان مدينة السويس.',
        edu: 'غير محدد',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-14',
        postedLabel: '14 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/793302/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'ja-marasi-steward',
        title: 'استيوارد',
        company: 'مطعم مراسي بورتوفيق (أسماك)',
        areas: ['السويس'],
        category: 'ضيافة ومطاعم',
        salary: 'غير مذكور (مرتب وتبس)',
        salaryKnown: false,
        req: 'خبرة سابقة في المطاعم، ومن سكان مدينة السويس.',
        edu: 'غير محدد',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-14',
        postedLabel: '14 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/793371/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'ja-eva-medical-rep',
        title: 'مندوب دعاية طبية',
        company: 'إيفا فارما (EVA Pharma)',
        areas: ['السويس'],
        category: 'مبيعات',
        salary: '11,000 إلى 17,000 جنيه',
        salaryKnown: true,
        req: 'بكالوريوس صيدلة أو طب بيطري أو علوم، سيارة خاصة أو رخصة قيادة سارية. تغطي السويس والقناة والبحر الأحمر.',
        edu: 'مؤهل عالي',
        apply: 'التفاصيل وطريقة التقديم على صفحة الإعلان',
        posted: '2026-12-05',
        postedLabel: '5 ديسمبر',
        sourceName: 'وظائف العرب',
        sourceUrl: 'https://www.jobs-arab.com/eg/jobs/791389/',
        cta: 'صفحة الإعلان',
    },
    {
        id: 'nq-hvac-tech-249921',
        title: 'فني تكييف',
        company: 'مفاتيح سبارك',
        areas: ['السويس'],
        category: 'حرف وصناعة',
        salary: 'غير مذكور (حسب الخبرة)',
        salaryKnown: false,
        req: 'تشخيص أعطال التكييف · صيانة وإصلاح الأنظمة التجارية والصناعية · معرفة بالمكونات الكهربائية',
        edu: 'غير محدد',
        apply: 'التقديم من صفحة الإعلان على «وظيفتك بنقرة» — آخر موعد للتقديم 29 ديسمبر 2026',
        posted: '2026-12-14',
        postedLabel: '14 ديسمبر 2026',
        sourceName: 'وظيفتك بنقرة',
        sourceUrl: 'https://naqrajobs.com/jobs/eg/eg-suez/hvac-technicians/249921/',
        cta: 'صفحة الإعلان',
    },
];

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

// الوظيفة بتفضل في التطبيق ٣٠ يوم من نشرها، وبعد كده بتتشال لحد ما تتحقق تاني.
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
    const text = ['id', 'title', 'company', 'category', 'salary', 'req', 'posted', 'postedLabel', 'sourceName'];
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
    return Array.from(byId.values()).filter((job) => !isExpired(job));
}

let current: Job[] = mergeJobs(jobs, []);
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

export function mapSheetJob(row: any): Job | null {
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
    const phoneFound = rowPhone
        || (rowContact.match(/01\d{9}/) || [''])[0]
        || (reqText.match(/01\d{9}/) || [''])[0];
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
    // أي وظيفة مفيهاش أي طريقة تقديم (رقم/إيميل/لينك/نص واضح) مبتظهرش خالص،
    // حتى لو حالتها «منشورة» في الشيت.
    if (!phoneFound && !emailFound && !urlFound && applyLine === 'من التطبيق') return null;
    const iso = /^\d{4}-\d{2}-\d{2}/.test(rawDate) ? rawDate.slice(0, 10) : '';
    if (!iso) return null;
    const salary = String(row.salary || '').trim() || 'غير مذكور';
    return {
        id: 'emp-' + (String(row.ref || '').trim() || `${company}-${title}-${iso}`),
        title,
        company,
        areas: [place as Area],
        placeText: rawPlace && !/^(غير مذكور|مفيش|-|—|لا يوجد|\.)$/i.test(rawPlace) ? rawPlace : undefined,
        category: String(row.category || '').trim() || 'غير محدد',
        salary,
        salaryKnown: /[0-9]/.test(salary),
        req: String(row.req || '').trim() || 'الشروط مش مكتوبة في الإعلان — اسأل الشركة في المقابلة.',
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
        status: 'open',
        sourceIsSheet: !urlFound,
    };
}

// بيعدّ الوظايف الجديدة اللي لسه مش في القايمة، من غير ما يعرضها. التحديث
// التلقائي في الخلفية بيستخدمها عشان ما يقلبش القايمة تحت إيد المستخدم.
export function previewSheetJobs(rows: any[]): number {
    const mapped = rows.map(mapSheetJob).filter((job): job is Job => !!job && isCompleteJob(job) && !isExpired(job));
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
    const mapped = rows.map(mapSheetJob).filter((job): job is Job => !!job && isCompleteJob(job) && !isExpired(job));
    if (mapped.length === 0) return 0;
    const fresh = new Map<string, Job>();
    for (const job of mapped) fresh.set(job.id, job);
    const kept = current.filter((job) => !sheetJobIds.has(job.id));
    sheetJobIds = new Set(fresh.keys());
    publish(mergeJobs(kept, Array.from(fresh.values())));
    return mapped.length;
}
