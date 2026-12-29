// الترشيح حسب المؤهلات: بنستخرج المطلوب من نص الإعلان نفسه، وبنقارنه بالمؤهلات
// اللي المستخدم كتبها. أي حاجة الإعلان مش ذاكرها بتفضل فاضية، مفيش اختراع.
import { Job } from './jobs';

export type FitEdu = 'مؤهل عالي' | 'مؤهل متوسط' | 'بدون مؤهل' | '';

export type FitCv = { name: string; size: number; type: string; data?: string };

export type FitExp = { company: string; role: string; years: string };

export type Fit = {
    name: string;
    phone: string;
    edu: FitEdu;
    years: string;
    fields: string[];
    area: string;
    // السيرة اختيارية وبتتخزن على جهاز المستخدم بس، ومبتتبعتش لأي حد.
    cv?: FitCv;
    exp: FitExp[];
    certs: string;
    done: boolean;
};

export const emptyFit: Fit = { name: '', phone: '', edu: '', years: '', fields: [], area: '', exp: [], certs: '', done: false };

export const EDU_OPTIONS = ['مؤهل عالي', 'مؤهل متوسط', 'بدون مؤهل'];

// الشهادة اللي الإعلان بيطلبها. «غير مذكور» معناها إن الإعلان ساكت.
export function requiredEdu(text: string): FitEdu | 'غير مذكور' {
    const t = String(text || '');
    if (!t.trim()) return 'غير مذكور';
    if (/بدون مؤهل|لا يشترط مؤهل|أي مؤهل|مش مطلوب مؤهل/.test(t)) return 'بدون مؤهل';
    if (/بكالوريوس|ليسانس|مؤهل عالي|مؤهل عالٍ|جامعي|خريج جامعة/.test(t)) return 'مؤهل عالي';
    if (/دبلوم|مؤهل متوسط|ثانوية|إعدادية|ثانوي/.test(t)) return 'مؤهل متوسط';
    return 'غير مذكور';
}

const AR_NUM: Record<string, number> = {
    'واحد': 1, 'سنة': 1, 'سنتين': 2, 'اتنين': 2, 'ثلاث': 3, 'تلات': 3, 'أربع': 4, 'اربع': 4,
    'خمس': 5, 'ست': 6, 'سبع': 7, 'ثمان': 8, 'تسع': 9, 'عشر': 10,
};

// أقل عدد سنين خبرة مطلوب. null معناها إن الإعلان مش ذاكر الخبرة.
export function requiredYears(text: string): number | null {
    const t = String(text || '');
    if (!t.trim()) return null;
    if (/بدون خبرة|مفيش خبرة|لا يشترط خبرة|لا تحتاج خبرة|حديث التخرج/.test(t)) return 0;
    const cap = (value: number) => (value >= 0 && value <= 15 ? value : null);
    const range = t.match(/(\d{1,2})\s*(?:-|–|لـ|إلى|الى)\s*(\d{1,2})\s*(?:سنوات|سنة|سنين)/);
    if (range) {
        const low = cap(Number(range[1]));
        if (low !== null) return low;
    }
    const direct = t.match(/خبرة\s*(?:من\s*)?(\d{1,2})\s*(?:سنوات|سنة|سنين)/);
    if (direct) {
        const low = cap(Number(direct[1]));
        if (low !== null) return low;
    }
    const loose = t.match(/خبرة[^0-9]{0,8}(\d{1,2})/);
    if (loose) {
        const low = cap(Number(loose[1]));
        if (low !== null) return low;
    }
    for (const [word, n] of Object.entries(AR_NUM)) {
        if (new RegExp('خبرة[^.]{0,12}' + word).test(t)) return n;
    }
    return null;
}

// صيغة السنين بالعربي: سنة، سنتين، سنين.
export function yearsWord(value: number): string {
    if (value === 1) return 'سنة';
    if (value === 2) return 'سنتين';
    if (value <= 10) return `${value} سنين`;
    return `${value} سنة`;
}

// خانة المؤهل اللي الفلتر بيعرضها: مستخرجة من نص الإعلان، مش من خانة مخزنة.
export function eduBucketOf(job: Job): 'مؤهل عالي' | 'مؤهل متوسط' | 'بدون مؤهل' | 'غير محدد' {
    const need = requiredEdu([job.req, job.title].join(' '));
    if (need === 'غير مذكور') return 'غير محدد';
    return need;
}

export type FitResult = { score: number; reason: string; partial: boolean; matched: boolean; field: boolean };

export function fitOf(job: Job, fit: Fit): FitResult {
    const hay = [job.req, job.title].join(' ');
    const needEdu = requiredEdu(hay);
    const needYears = requiredYears(String(job.req || ''));
    const myYears = Number(String(fit.years || '').replace(/[^0-9]/g, '')) || 0;
    const fieldOk = fit.fields.length > 0 && fit.fields.includes(job.category);
    const eduKnown = needEdu !== 'غير مذكور';
    const yearsKnown = needYears !== null;
    let score = 0;
    let reason = '';
    if (fieldOk) {
        score += 40;
        reason = `مجالك: ${job.category}`;
    }
    if (yearsKnown && myYears >= (needYears as number)) {
        score += 35;
        if (!reason) reason = (needYears as number) === 0 ? 'الإعلان مش طالب خبرة' : `خبرة ${yearsWord(needYears as number)} مطلوبة، عندك ${myYears}`;
    } else if (yearsKnown) {
        score += 5;
    }
    if (eduKnown && fit.edu && fit.edu === needEdu) {
        score += 20;
        if (!reason) reason = `مؤهلك: ${needEdu}`;
    }
    if (fit.area && Array.isArray(job.areas) && job.areas.includes(fit.area as never)) score += 10;
    const partial = !yearsKnown || !eduKnown;
    if (!reason) {
        if (fieldOk) reason = `مجالك: ${job.category}`;
        else if (!yearsKnown && !eduKnown) {
            score += 12;
            reason = 'الإعلان مش ذاكر المؤهل ولا الخبرة';
        } else if (yearsKnown) {
            reason = `مطلوب خبرة ${yearsWord(needYears as number)}`;
        } else {
            reason = `مطلوب ${needEdu}`;
        }
    }
    if (partial) score += 6;
    // المجال هو أول شرط: لو المستخدم اختار مجالات، الوظيفة اللي في مجال تاني
    // مش «مناسبة ليه» حتى لو خبرتها ومؤهلها مظبوطين. المجال اللي الشيت ساكت عنه
    // («غير محدد») بيفضل داخل بالخبرة والمؤهل، ومكتوب في السبب إن مجالها مش معروف.
    const fieldUnknown = !job.category || job.category === 'غير محدد';
    const fieldMatters = fit.fields.length > 0;
    const matched = score >= 35 && (!fieldMatters || fieldOk || fieldUnknown);
    return { score, reason, partial, matched, field: fieldOk };
}

// الوظايف مرتبة بالأقرب لمؤهلات المستخدم: مجاله الأول، وبعده الخبرة والمؤهل.
export function rankJobs(list: Job[], fit: Fit) {
    return list
        .map((job) => ({ job, fit: fitOf(job, fit) }))
        .sort((a, b) => Number(b.fit.field) - Number(a.fit.field) || b.fit.score - a.fit.score || a.job.title.localeCompare(b.job.title));
}


// نص السيرة الذاتية اللي بيتنسخ أو بيتبعت على واتساب. من بيانات المستخدم بس.
export function cvText(fit: Fit): string {
    const lines: string[] = [];
    if (fit.name) lines.push(fit.name);
    if (fit.phone) lines.push(`الموبايل: ${fit.phone}`);
    if (fit.edu) lines.push(`المؤهل: ${fit.edu}`);
    if (fit.years) lines.push(`سنوات الخبرة: ${fit.years}`);
    if (fit.fields.length) lines.push(`المجالات: ${fit.fields.join('، ')}`);
    if (fit.area) lines.push(`المنطقة: ${fit.area}`);
    const exp = (fit.exp || []).filter((item) => item.company || item.role);
    if (exp.length) {
        lines.push('');
        lines.push('الخبرات:');
        for (const item of exp) {
            lines.push(`- ${[item.role, item.company, item.years ? yearsWord(Number(item.years)) : ''].filter(Boolean).join(' — ')}`);
        }
    }
    if (fit.certs.trim()) {
        lines.push('');
        lines.push(`الشهادات: ${fit.certs.trim()}`);
    }
    return lines.join('\n');
}
