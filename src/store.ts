import { useLocalState } from './kit';
import { areaText, AREA_LIST, getJobs, Job } from './jobs';

// بيانات المتقدم بتتحفظ على جهازه هو (مش على النت)، وبتفضل موجودة لما يرجع
// يفتح التطبيق من نفس المتصفح. عشان كده التقديم على وظيفة تانية بيبقى خطوة واحدة.
export type SkillItem = { name: string; level: string };

export type Profile = {
    name: string;
    phone: string;
    email: string;
    age: string;
    specialty: string;
    area: string;
    qualification: string;
    military: string;
    gender: string;
    experience: string;
    years: string;
    roles: string;
    // فترة الخبرة: من سنة كذا لسنة كذا.
    expFrom: string;
    expTo: string;
    skills: string;
    // مهارات على شكل مربعات: اسم + درجة.
    skillList: SkillItem[];
    computers: SkillItem[];
    // رخص القيادة اللي معاه (ممكن أكتر من واحدة).
    licenses: string[];
    // الراتب المطلوب: بيظهر في «شغلني» بس.
    salary: string;
    languages: string;
    courses: string;
};

export const emptyProfile: Profile = {
    name: '',
    phone: '',
    email: '',
    age: '',
    specialty: '',
    area: '',
    qualification: '',
    military: '',
    gender: '',
    experience: '',
    years: '',
    roles: '',
    expFrom: '',
    expTo: '',
    skills: '',
    skillList: [],
    computers: [],
    licenses: [],
    salary: '',
    languages: '',
    courses: '',
};

export const qualifications = ['بكالوريوس', 'ماجستير أو دكتوراه', 'دبلوم فوق المتوسط', 'دبلوم فني أو متوسط', 'ثانوية عامة', 'إعدادية', 'مؤهل آخر'];
export const militaryOptions = ['أديت الخدمة', 'معافى', 'لم أؤدِّ الخدمة بعد', 'غير مطلوب'];
export const genders = ['ذكر', 'أنثى'];
export const experienceOptions = ['عندي خبرة', 'بدون خبرة'];
// سكن الشخص: نفس مناطق السويس التمانية اللي الوظايف بتتكتب بيها.
export const areas: string[] = [...AREA_LIST];

// كل الأرقام في التطبيق بالإنجليزي: بنحوّل أي رقم عربي (٠١٢٣) أو فارسي (۰۱۲۳) لوحده
// بدل ما نرفض اللي بيكتبه.
const ARABIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const DIGIT_MAP: Record<string, string> = {
    '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4',
    '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9',
    '\u06F0': '0', '\u06F1': '1', '\u06F2': '2', '\u06F3': '3', '\u06F4': '4',
    '\u06F5': '5', '\u06F6': '6', '\u06F7': '7', '\u06F8': '8', '\u06F9': '9',
};

export function toEnglishDigits(value: string) {
    return String(value ?? '').replace(ARABIC_DIGITS, (digit) => DIGIT_MAP[digit] || digit).replace(/\u066B/g, '.').replace(/\u066C/g, ',');
}

export function dateText(at: Date) {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(at.getDate())}/${pad(at.getMonth() + 1)}/${at.getFullYear()}`;
}

export function dateTimeText(at: Date) {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

// التحقق بيقدم: لو عدّى أكتر من 14 يوم على آخر تحقق، الوظيفة بتتحوط بعلامة
// إنها محتاجة تحقق تاني بدل ما تبان جديدة.
export const STALE_AFTER_DAYS = 14;

export function verificationAgeDays(checkedIso: string) {
    const checked = new Date(`${checkedIso}T00:00:00`);
    const diff = Date.now() - checked.getTime();
    if (!Number.isFinite(diff)) return 0;
    return Math.max(0, Math.floor(diff / 86400000));
}

// أي حقل مش نص (بروفايل قديم محفوظ من نسخة قبل كده، قيمة ناقصة) بيتعامل كفاضي
// بدل ما يوقّع الصفحة كلها.
export function clean(value: string) {
    return String(value ?? '').replace(/[\u200e\u200f\u061c]/g, '').replace(/\s+/g, ' ').trim();
}

export function phoneDigits(value: string) {
    return toEnglishDigits(clean(value)).replace(/\s|-/g, '');
}

// المؤهل بيتحوّل لمستوى عشان الوظيفة اللي بتطلب «مؤهل متوسط» تترشح لصاحب
// الإعدادية أو الدبلوم الفني، مش بس لحامل البكالوريوس.
export function eduBucket(qualification: string): 'مؤهل عالي' | 'مؤهل متوسط' | 'غير محدد' {
    const value = clean(qualification);
    if (value === 'بكالوريوس' || value === 'ماجستير أو دكتوراه' || value === 'دبلوم فوق المتوسط') return 'مؤهل عالي';
    if (value === 'دبلوم فني أو متوسط' || value === 'ثانوية عامة' || value === 'إعدادية') return 'مؤهل متوسط';
    return 'غير محدد';
}

export const AGE_MIN = 18;
export const AGE_MAX = 50;

// السن مقبول من 18 لـ 50 سنة بس، والأرقام بالإنجليزي زي باقي التطبيق.
export function ageNumber(value: string) {
    return toEnglishDigits(clean(value)).replace(/\s/g, '');
}

export function profileErrors(profile: Profile): Partial<Record<keyof Profile, string>> {
    const next: Partial<Record<keyof Profile, string>> = {};
    const words = clean(profile.name).split(' ').filter((word) => word.length > 1);
    if (words.length < 4) next.name = 'اكتب الاسم رباعي: أربع كلمات على الأقل.';
    if (!/^01[0125]\d{8}$/.test(phoneDigits(profile.phone))) next.phone = 'اكتب رقم موبايل مصري صح، يبدأ بـ 01 و11 رقم.';
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(profile.email))) next.email = 'الإيميل مش مكتوب صح. سِيبه فاضي لو مش عايز تكتبه.';
    const age = ageNumber(profile.age);
    if (!age) next.age = 'اكتب السن. المقبول من 18 لـ 50 سنة.';
    else if (!/^\d{1,3}$/.test(age)) next.age = 'السن أرقام بس، مثال: 24.';
    else if (Number(age) < AGE_MIN || Number(age) > AGE_MAX) next.age = `السن لازم يكون بين ${AGE_MIN} و${AGE_MAX} سنة.`;
    if (!profile.qualification) next.qualification = 'اختار المؤهل.';
    if (!profile.military) next.military = 'اختار الموقف من التجنيد.';
    if (!profile.gender) next.gender = 'اختار النوع.';
    if (!profile.experience) next.experience = 'اختار الخبرة أو بدون خبرة.';
    if (profile.years && !/^\d{1,2}([.,]\d)?$/.test(toEnglishDigits(clean(profile.years)))) next.years = 'سنين الخبرة أرقام بس، مثال: 3 أو 2.5.';
    return next;
}

// السيرة الذاتية مش بتتكتب لو البيانات ناقصة أو غلط: بنرجع كل حاجة ناقصة بالاسم
// عشان الشخص يعرف يصلح إيه بالظبط.
export type CvProblem = { field: string; message: string };

const fieldNames: Record<string, string> = {
    name: 'الاسم الرباعي',
    phone: 'رقم الموبايل',
    email: 'الإيميل',
    age: 'السن',
    qualification: 'المؤهل',
    military: 'الموقف من التجنيد',
    gender: 'النوع',
    experience: 'الخبرة',
    years: 'سنين الخبرة',
};

export function cvProblems(profile: Profile): CvProblem[] {
    const errors = profileErrors(profile);
    const problems: CvProblem[] = [];
    (Object.keys(errors) as (keyof Profile)[]).forEach((key) => {
        // رسالة الاسم في السيرة مبتكررش اسم الحقل: العنوان جنبها أصلاً.
        const message = key === 'name' ? 'أربع كلمات على الأقل.' : String(errors[key]);
        problems.push({ field: fieldNames[String(key)] || String(key), message });
    });
    if (!clean(profile.area)) {
        problems.push({ field: 'السكن', message: 'اختار ساكن فين (السويس أو العين السخنة أو الأدبية أو رأس سدر أو الأربعين أو عتاقة).' });
    }
    if (profile.experience === 'عندي خبرة' && !clean(profile.years)) {
        problems.push({ field: 'سنين الخبرة', message: 'اخترت «عندي خبرة» — اكتب عدد السنين بالأرقام الإنجليزية، مثال: 3.' });
    }
    if (profile.experience === 'عندي خبرة' && !clean(profile.roles)) {
        problems.push({ field: 'الخبرة العملية', message: 'اكتب الوظايف اللي اشتغلت فيها: وظيفة في كل سطر مع الشركة والسنين.' });
    }
    if (!clean(profile.skills) && (profile.skillList || []).length === 0) {
        problems.push({ field: 'المهارات', message: 'اكتب المهارات اللي بتعرفها، مثال: صيانة لوحات كهرباء، قراءة مخططات.' });
    }
    return problems;
}

export function isComplete(profile: Profile) {
    return Object.keys(profileErrors(profile)).length === 0;
}

export function experienceLine(profile: Profile) {
    const years = toEnglishDigits(clean(profile.years));
    if (profile.experience === 'عندي خبرة') return years ? `عندي خبرة (${years} سنة)` : 'عندي خبرة';
    return profile.experience || 'غير محدد';
}

export function cvLines(profile: Profile): string[] {
    const lines: string[] = [];
    const name = clean(profile.name);
    if (name) lines.push(name);
    const contact = [phoneDigits(profile.phone), clean(profile.email), clean(profile.area)].filter(Boolean).join(' · ');
    if (contact) lines.push(contact);
    const facts: string[] = [];
    if (ageNumber(profile.age)) facts.push(`السن: ${ageNumber(profile.age)} سنة`);
    if (clean(profile.specialty)) facts.push(`التخصص: ${clean(profile.specialty)}`);
    if (profile.qualification) facts.push(`المؤهل: ${profile.qualification}`);
    if (profile.experience) facts.push(`الخبرة: ${experienceLine(profile)}`);
    if (profile.military) facts.push(`التجنيد: ${profile.military}`);
    if (profile.gender) facts.push(`النوع: ${profile.gender}`);
    if (facts.length) lines.push('', facts.join(' · '));
    const sections: [string, string][] = [
        ['الخبرة العملية', profile.roles],
        ['المهارات', profile.skills],
        ['الدورات', profile.courses],
        ['اللغات', profile.languages],
    ];
    for (const [title, body] of sections) {
        const value = clean(body);
        if (!value) continue;
        lines.push('', title, value);
    }
    return lines;
}

export function cvText(profile: Profile) {
    return cvLines(profile).join('\n');
}

export function applySubject(job: Job) {
    return `التقديم على وظيفة ${job.title} - ${job.company}`;
}

export function applyMessage(profile: Profile, job: Job) {
    const lines = [
        `التقديم على وظيفة: ${job.title}`,
        `الشركة: ${job.company}`,
        `مكان العمل: ${areaText(job)}`,
        '',
        `الاسم: ${clean(profile.name)}`,
        `الموبايل: ${phoneDigits(profile.phone)}`,
    ];
    if (clean(profile.email)) lines.push(`الإيميل: ${clean(profile.email)}`);
    if (ageNumber(profile.age)) lines.push(`السن: ${ageNumber(profile.age)} سنة`);
    if (clean(profile.specialty)) lines.push(`التخصص: ${clean(profile.specialty)}`);
    lines.push(
        `المؤهل: ${profile.qualification}`,
        `الموقف من التجنيد: ${profile.military}`,
        `النوع: ${profile.gender}`,
        `الخبرة: ${experienceLine(profile)}`,
    );
    if (clean(profile.area)) lines.push(`السكن: ${clean(profile.area)}`);
    const period = [clean(profile.expFrom), clean(profile.expTo)].filter(Boolean).join(' - ');
    if (clean(profile.roles) || period) {
        lines.push('', 'الخبرة العملية:');
        if (period) lines.push(`الفترة: من سنة ${clean(profile.expFrom) || '—'} لسنة ${clean(profile.expTo) || '—'}`);
        if (clean(profile.roles)) lines.push(clean(profile.roles));
    }
    const skills = (profile.skillList || []).map((item) => `${item.name}${item.level ? ` (${item.level})` : ''}`);
    if (skills.length > 0) lines.push('', 'المهارات:', skills.join(' · '));
    else if (clean(profile.skills)) lines.push('', 'المهارات:', clean(profile.skills));
    const computers = (profile.computers || []).map((item) => `${item.name}${item.level ? ` (${item.level})` : ''}`);
    if (computers.length > 0) lines.push('', 'الكمبيوتر:', computers.join(' · '));
    if ((profile.licenses || []).length > 0) lines.push('', 'رخصة القيادة:', profile.licenses.join(' · '));
    if (clean(profile.languages)) lines.push('', 'اللغات:', clean(profile.languages));
    // الرسالة الجاهزة بتحتوي السيرة اللي التطبيق بناها، في قطعة واحدة، عشان
    // الشخص ينسخها مرة واحدة ويبعتها زي ما هي.
    lines.push('', 'السيرة الذاتية:', ...cvLines(profile));
    lines.push('', `الإعلان: ${job.sourceUrl}`);
    return lines.join('\n');
}

export type Channel =
    | { kind: 'email'; address: string }
    | { kind: 'phone'; phone: string }
    | { kind: 'source' };

// طريقة التقديم بتتحدد من الإعلان نفسه. مفيش إيميل أو رقم بيتكتب هنا من عندنا:
// الإيميل (لو الإعلان فيه إيميل) أو الرقم (لو الإعلان فيه رقم) أو صفحة الإعلان.
const PHONE = /01[0125]\d{8}/;

export function channelFor(job: Job): Channel {
    if (job.applyEmail) return { kind: 'email', address: job.applyEmail };
    const found = job.apply.match(PHONE);
    if (found) return { kind: 'phone', phone: found[0] };
    return { kind: 'source' };
}

// تطبيع العربي للبحث والمطابقة: بيتجاهل التشكيل وفروق الهمزة والتاء المربوطة
// والياء، ويحوّل أي علامة لمسافة. «اداري» و«إداري» بيبقوا نفس الكلمة.
export function foldArabic(value: string) {
    return String(value || '')
        .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/[ىي]/g, 'ي')
        .replace(/[ؤئء]/g, '')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .toLowerCase()
        .trim();
}

export function waLink(phone: string, text: string) {
    return `https://wa.me/2${phone}?text=${encodeURIComponent(text)}`;
}

export function mailLink(address: string, subject: string, body: string) {
    return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// سجل التقديمات: تاريخ آخر تقديم لكل وظيفة، على جهاز المتقدم.
export type Applications = Record<string, string>;

// سكن قديم اتسجل قبل ما المناطق تتفصل: «عتاقة والأدبية» بقت عتاقة.
// فيصل والجناين اتشالوا من الفلتر: فيصل جوه السويس، والجناين أقرب حاجة ليها عتاقة.
const OLD_AREAS: Record<string, string> = { 'عتاقة والأدبية': 'عتاقة', 'فيصل': 'السويس', 'الجناين': 'عتاقة', 'السخنة': 'العين السخنة' };

// بروفايل قديم محفوظ على الجهاز (من نسخة قبل ما الحقول الجديدة تتضاف) كان بيرجع
// ناقص، وأي قراءة لحقل مش موجود كانت بتوقّع الصفحة. بنكمّل الناقص بالافتراضي
// وبنضمن إن كل حقل نص أو قايمة زي ما هو متوقع.
export function normalizeProfile(saved: any): Profile {
    const value = saved && typeof saved === 'object' ? saved : {};
    const next: any = { ...emptyProfile };
    for (const key of Object.keys(emptyProfile) as (keyof Profile)[]) {
        const fallback = emptyProfile[key];
        const given = (value as any)[key];
        if (Array.isArray(fallback)) {
            next[key] = Array.isArray(given) ? given.filter((item: any) => item && typeof item === 'object') : [];
        } else {
            next[key] = typeof given === 'string' ? given : given === undefined || given === null ? fallback : String(given);
        }
    }
    return next as Profile;
}

export function useProfile() {
    const [raw, setProfile, meta] = useLocalState<Profile>('rezq.profile.v2', emptyProfile);
    const profile = normalizeProfile(raw);
    const fixed = profile.area && OLD_AREAS[profile.area] ? { ...profile, area: OLD_AREAS[profile.area] } : profile;
    return [fixed, setProfile, meta] as const;
}

export function useApplications() {
    return useLocalState<Applications>('rezq.apps.v1', {});
}

// ---------- الترشيح ----------
// الترشيح بيبني على بيانات الشخص نفسه: مؤهله، وسنه، وسكنه، وخبرته، ومجاله.
// مفيش وظيفة مقفولة أو مقدّم عليها بتظهر، ولو مفيش حاجة مناسبة بنقول كده بصراحة.

export type Suggestion = { job: Job; reasons: string[]; score: number };

const FIELD_WORDS: { category: string; words: string[] }[] = [
    { category: 'هندسة', words: ['مهندس', 'هندسة', 'كهربا', 'ميكانيكا', 'مدني'] },
    { category: 'جودة', words: ['جودة', 'quality', 'مطابقة'] },
    { category: 'مشتريات ومخازن', words: ['مشتريات', 'مخازن', 'مخزن', 'شراء'] },
    { category: 'محاسبة ومالية', words: ['محاسب', 'محاسبة', 'مالية', 'حسابات'] },
    { category: 'فني', words: ['فني', 'صيانة', 'لحام', 'كهرباء', 'تركيب'] },
    { category: 'لوجستيات وتخليص', words: ['لوجست', 'تخليص', 'شحن', 'نقل', 'مستودع'] },
    { category: 'إنتاج وتشغيل', words: ['إنتاج', 'تشغيل', 'خط', 'مصنع', 'عامل'] },
    { category: 'سلامة وصحة مهنية', words: ['سلامة', 'صحة مهنية', 'hse', 'أمان'] },
    { category: 'أمن', words: ['أمن', 'حراسة', 'سيكيوريتي'] },
    { category: 'ضيافة ومطاعم', words: ['ضيافة', 'مطعم', 'كافيه', 'شيف', 'ويتر', 'بارista', 'بارستا'] },
    { category: 'مبيعات', words: ['مبيعات', 'بيع', 'كاشير', 'تسويق'] },
    { category: 'زراعة', words: ['زراعة', 'مزرعة', 'ري'] },
    { category: 'خياطة وغزل', words: ['خياط', 'خياطة', 'غزل', 'نسيج', 'ملابس', 'تطريز', 'مصنع ملابس'] },
    { category: 'مقاولات', words: ['مقاولات', 'بناء', 'محارة', 'خرسانة', 'حدادة', 'نجارة', 'عزل', 'موقع إنشائي'] },
    { category: 'تعليم', words: ['معلم', 'مدرس', 'تدريس', 'تعليم', 'حضانة', 'مدرسة'] },
    { category: 'صحة', words: ['تمريض', 'ممرض', 'صيدل', 'مختبر', 'أشعة', 'طبيب', 'رعاية صحية', 'تحاليل'] },
    { category: 'موارد بشرية', words: ['موارد بشرية', 'توظيف', 'شؤون عاملين', 'hr'] },
    { category: 'برمجة وشبكات', words: ['برمجة', 'شبكات', 'دعم فني', 'مطور', 'سوفتوير', 'بيانات', 'it'] },
    { category: 'قيادة وتوصيل', words: ['سائق', 'قيادة', 'توصيل', 'مندوب', 'معدات ثقيلة', 'نقل'] },
    { category: 'حرف وصناعة', words: ['كهربا', 'سباكة', 'لحام', 'نجارة', 'صيانة', 'ميكانيكا', 'خراطة', 'حدادة'] },
    { category: 'إداري', words: ['إداري', 'سكرتير', 'استقبال', 'أرشيف', 'موارد بشرية'] },
];

function fieldsFromProfile(profile: Profile) {
    const text = `${profile.roles} ${profile.skills}`.toLowerCase();
    return FIELD_WORDS.filter((entry) => entry.words.some((word) => text.includes(word.toLowerCase()))).map((entry) => entry.category);
}

function hasProfile(profile: Profile) {
    return Boolean(clean(profile.name) && clean(profile.qualification));
}

export function rankJobs(profile: Profile, apps: Applications, options: { excludeId?: string; sameAs?: Job; limit?: number } = {}): Suggestion[] {
    const limit = options.limit ?? 5;
    const myFields = fieldsFromProfile(profile);
    const age = Number(ageNumber(profile.age));
    const myArea = clean(profile.area);
    const scored: Suggestion[] = [];

    for (const job of getJobs()) {
        if (job.status === 'closed') continue;
        if (apps[job.id]) continue;
        if (options.excludeId && job.id === options.excludeId) continue;

        const reasons: string[] = [];
        let score = 0;

        // التخصص اللي الشخص كتبه هو أقوى إشارة: كلمات التخصص اللي بتظهر في اسم
        // الوظيفة أو متطلباتها بترفع الوظيفة لأول القايمة.
        const specialty = clean(profile.specialty).toLowerCase();
        if (specialty) {
            const words = specialty.split(/[\s،,\/]+/).filter((word) => word.length > 2);
            const haystack = `${job.title} ${job.req} ${job.category}`.toLowerCase();
            const hits = words.filter((word) => haystack.includes(word)).length;
            if (hits > 0) {
                score += 5 + hits;
                reasons.unshift('مطابق لتخصصك');
            }
        }

        const myEdu = eduBucket(profile.qualification);
        if (myEdu !== 'غير محدد' && job.edu === myEdu) {
            score += 3;
            reasons.push('مناسب لمؤهلك');
        } else if (job.edu === 'غير محدد') {
            score += 1;
        } else if (myEdu === 'مؤهل عالي' && job.edu === 'مؤهل متوسط') {
            // مؤهل أعلى من المطلوب: مقبول، بس مش أولوية.
            score += 1;
        }

        if (myFields.includes(job.category)) {
            score += 3;
            reasons.push('نفس مجالك');
        }

        if (myArea && job.areas.includes(myArea as any)) {
            score += 2;
            reasons.push('قريب من سكنك');
        }

        const reqText = `${job.req} ${job.title}`;
        if (profile.experience === 'بدون خبرة' && /بدون خبرة|لا يشترط|مبتدئ/.test(reqText)) {
            score += 2;
            reasons.push('مش محتاج خبرة');
        }
        if (profile.experience === 'عندي خبرة' && /خبرة|سنين/.test(reqText)) {
            score += 1;
            reasons.push('بيطلب خبرة عندك');
        }

        if (age && /(?:السن|سن)\D{0,12}(\d{2})\D{0,6}(\d{2})/.test(reqText)) {
            const found = reqText.match(/(?:السن|سن)\D{0,12}(\d{2})\D{0,6}(\d{2})/);
            if (found) {
                const low = Number(found[1]);
                const high = Number(found[2]);
                if (age < low || age > high) continue;
                score += 1;
                reasons.push('سنّك في المدى المطلوب');
            }
        }

        if (options.sameAs) {
            const same = options.sameAs;
            if (job.category === same.category) score += 2;
            if (job.edu === same.edu) score += 1;
            if (job.areas.some((area) => same.areas.includes(area))) score += 1;
            if (!reasons.length && job.category === same.category) reasons.push('نفس المجال');
            if (!reasons.length && job.areas.some((area) => same.areas.includes(area))) reasons.push('نفس المنطقة');
        }

        if (score <= 0) continue;
        // عند التساوي، الأحدث الأول.
        scored.push({ job, reasons: reasons.slice(0, 3), score: score * 100 + Number(job.posted.replace(/-/g, '').slice(0, 8)) / 100000 });
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function canSuggest(profile: Profile) {
    return hasProfile(profile);
}
