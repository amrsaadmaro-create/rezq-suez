import { getJobs } from './jobs';
import { sameCode } from './code';

// مراحل التقديم بالترتيب. القيمة اللي بتتخزن في الشيت هي نص الحالة،
// والقيم المسموحة أربعة وبس: تم التقديم، تم مشاهدة ملفك، تم القبول، تم الرفض.
export type Stage = 'sent' | 'viewed' | 'accepted' | 'rejected';

export const STAGES: { key: 'sent' | 'viewed' | 'decision'; label: string }[] = [
    { key: 'sent', label: 'تم التقديم' },
    { key: 'viewed', label: 'تم مشاهدة ملفك' },
    { key: 'decision', label: 'القبول أو الرفض' },
];

export type ApplicationRow = {
    jobId: string;
    title: string;
    company: string;
    date: string;
    stage: Stage;
};

export type LookupResult =
    | { ok: true; name: string; code?: string; applications: ApplicationRow[] }
    | { ok: false; message: string };

// خدمة التسجيل والمتابعة: Google Apps Script مربوط بشيت «تسجيلات رزق السوايسة».
// التسجيل بيتكتب في الشيت، والتطبيق مش بيقول «تم» غير لما الخدمة ترجّع إن السطر
// اتسجل. والمتابعة بتقرا بالكود أو بالموبايل من أي جهاز.
export const LOOKUP_URL = 'https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec';

// الخدمة بترد بـ JSONP: اسم الدالة ثابت ومش بيتغيّر، والطلب بيتبعت كسكربت عشان
// الصفحة على GitHub Pages مش بتقدر تعمل طلب عادي لخدمة على نطاق تاني.
const CALLBACK_NAME = '__rezqStatusCallback';
const LOOKUP_TIMEOUT_MS = 12000;

type RemoteRow = { job?: string; jobId?: string; title?: string; company?: string; date?: string; status?: string };
type RemoteJob = {
    ref?: string;
    company?: string;
    title?: string;
    place?: string;
    salary?: string;
    date?: string;
    status?: string;
    applicants?: { name?: string; phone?: string; date?: string; status?: string }[];
};

type Payload = {
    ok?: boolean;
    empty?: boolean;
    lookupOff?: boolean;
    registered?: boolean;
    found?: boolean;
    code?: string;
    name?: string;
    applications?: RemoteRow[];
    jobs?: RemoteJob[];
    error?: string;
};

// شاشة الشركة: وظايف صاحب الشركة والمتقدمين على كل واحدة، بالموبايل.
export type EmployerJob = {
    ref: string;
    company: string;
    title: string;
    place: string;
    salary: string;
    date: string;
    status: string;
    applicants: { name: string; phone: string; date: string; status: string }[];
};

export async function employerByPhone(phone: string): Promise<{ ok: boolean; jobs: EmployerJob[]; message?: string }> {
    if (serviceUnavailable()) return { ok: false, jobs: [], message: SERVICE_DOWN_NOTE };
    const payload = await askServer({ action: 'employer', phone: phoneDigitsOnly(phone) });
    if (payload && payload.lookupOff) {
        return { ok: false, jobs: [], message: 'عرض المتقدمين بالموبايل متوقف مؤقتًا لحد ما نضيف خطوة تحقق من الرقم. بيانات المتقدمين مش بتظهر بالرقم لوحده.' };
    }
    if (!payload || !payload.ok) return { ok: false, jobs: [] };
    const jobs = (payload.jobs || []).map((job) => ({
        ref: String(job.ref || ''),
        company: String(job.company || ''),
        title: String(job.title || ''),
        place: String(job.place || ''),
        salary: String(job.salary || ''),
        date: String(job.date || ''),
        status: String(job.status || ''),
        applicants: (job.applicants || []).map((person) => ({
            name: String(person.name || ''),
            phone: String(person.phone || ''),
            date: String(person.date || ''),
            status: String(person.status || ''),
        })),
    }));
    return { ok: true, jobs };
}

// حفظ وظيفة الشركة في الشيت عشان تفضل مربوطة بموبايل صاحبها.
export async function saveEmployerJob(fields: Record<string, string>): Promise<{ ok: boolean }> {
    if (serviceUnavailable()) return { ok: false };
    // method = طريقة التقديم (واتساب/إيميل + القيمة) عشان تتسجل في عمودها في تاب المراجعة.
    const payload = await askServer({ action: 'post', ...fields });
    return { ok: Boolean(payload && payload.ok) };
}

function phoneDigitsOnly(value: string) {
    return String(value || '').replace(/[^0-9]/g, '');
}

// خدمة الشيت (Apps Script) ممكن تكون واقفة. بنفتكر آخر نتيجة عشان مانخلّيش
// المستخدم يستنى ٣٥ ثانية على كل زرار، ومانقولوش «تم» وهو متمّش. بنعيد المحاولة
// لوحدنا كل ١٠ دقايق، فأول ما ترجع القايمة بترجع معاها.
let serviceRetryAt = 0;
const SERVICE_RETRY_MS = 10 * 60 * 1000;

export function serviceUnavailable(): boolean {
    return Date.now() < serviceRetryAt;
}

// الرسالة اللي بتتقال للمستخدم لما الخدمة واقعة. واضحة ومش عامة.
export const SERVICE_DOWN_NOTE = 'التسجيل مش متاح مؤقتًا — خدمة التسجيل واقفة دلوقتي. بياناتك محفوظة على جهازك، وتقدر تبعتها بنفسك من الإيميل اللي تحت.';

// الخدمة بترد باسم دالة واحد ثابت، فلو طلبين اشتغلوا في نفس الوقت الرد بتاع
// واحد منهم بيوصل للطلب التاني ويقوله «تم» وهو ما تمّش. عشان كده الطلبات
// بتمشي واحدة ورا التانية، والوقت بيبدأ لما الطلب نفسه يتبعت.
let chain: Promise<unknown> = Promise.resolve();

// محاولة واحدة بوقت محدد.
function askServerOnce(params: Record<string, string>, timeoutMs: number): Promise<Payload | null> {
    const next = chain.then(() => runOnce(params, timeoutMs), () => runOnce(params, timeoutMs));
    chain = next.then(() => undefined, () => undefined);
    return next;
}

function runOnce(params: Record<string, string>, timeoutMs: number): Promise<Payload | null> {
    return new Promise((resolve) => {
        if (!LOOKUP_URL || typeof window === 'undefined' || typeof document === 'undefined') {
            resolve(null);
            return;
        }
        const host = window as unknown as Record<string, unknown>;
        let settled = false;
        const script = document.createElement('script');
        const finish = (value: Payload | null) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            try {
                delete host[CALLBACK_NAME];
            } catch {
                host[CALLBACK_NAME] = undefined;
            }
            if (script.parentNode) script.parentNode.removeChild(script);
            resolve(value);
        };
        const timer = window.setTimeout(() => finish(null), timeoutMs);
        host[CALLBACK_NAME] = (data: Payload) => finish(data || {});
        const query = Object.entries(params)
            .filter(([, value]) => String(value || '').length > 0)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
            .join('&');
        // بصمة وقت مع كل قراءة: الوظيفة الجديدة في الشيت تظهر فورًا، ومفيش
        // نسخة قديمة بتتخدم من الكاش.
        script.src = `${LOOKUP_URL}?${query}&_t=${Date.now()}`;
        script.async = true;
        script.onerror = () => finish(null);
        document.head.appendChild(script);
    });
}

// قراية الشيت بتحصل عن طريق الشبكة، وساعات الخدمة بتتأخر. بنحاول ٣ مرات
// بمدة أطول، والخطأ مبيظهرش غير لما كل المحاولات تفشل.
async function askServer(params: Record<string, string>): Promise<Payload | null> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
        const out = await askServerOnce(params, attempt === 0 ? LOOKUP_TIMEOUT_MS : LOOKUP_TIMEOUT_MS + 8000);
        if (out) {
            serviceRetryAt = 0;
            return out;
        }
        if (attempt < 2) await new Promise((done) => setTimeout(done, 700 * (attempt + 1)));
    }
    serviceRetryAt = Date.now() + SERVICE_RETRY_MS;
    return null;
}

export function stageFromText(value: string): Stage {
    const text = String(value || '').trim();
    if (text === 'تم مشاهدة ملفك') return 'viewed';
    if (text === 'تم القبول') return 'accepted';
    if (text === 'تم الرفض') return 'rejected';
    return 'sent';
}

// التاريخ اللي جاي من الشيت ممكن يكون ISO كامل؛ بنعرضه بصيغة يوم/شهر/سنة.
function prettyDate(value: string) {
    const text = String(value || '');
    if (!/^\d{4}-\d{2}-\d{2}T/.test(text)) return text;
    const at = new Date(text);
    if (Number.isNaN(at.getTime())) return text;
    const pad = (v: number) => String(v).padStart(2, '0');
    return `${pad(at.getDate())}/${pad(at.getMonth() + 1)}/${at.getFullYear()}`;
}

function rowsFrom(payload: Payload): ApplicationRow[] {
    const rows = Array.isArray(payload.applications) ? payload.applications : [];
    return rows.map((row) => {
        const jobId = row.job || row.jobId || '';
        const job = jobId ? getJobs().find((item) => item.id === jobId) : undefined;
        return {
            jobId,
            title: job ? job.title : row.title || 'وظيفة',
            company: job ? job.company : row.company || '',
            date: prettyDate(row.date || ''),
            stage: stageFromText(row.status || ''),
        };
    });
}

// حفظ التسجيل في الشيت. بيرجّع true بس لما الخدمة تأكد إن السطر اتسجل.
export async function saveRegistration(fields: Record<string, string>): Promise<boolean> {
    if (serviceUnavailable()) return false;
    const payload = await askServer({ action: 'save', ...fields });
    return Boolean(payload && payload.ok);
}

// تسجيل تقديم على وظيفة، عشان يبان في «متابعة» من أي جهاز.
export async function saveApplication(fields: Record<string, string>): Promise<boolean> {
    if (serviceUnavailable()) return false;
    const payload = await askServer({ action: 'apply', ...fields });
    return Boolean(payload && payload.ok);
}

export type LocalSnapshot = {
    code: string;
    name: string;
    applied: Record<string, string>;
};

function fromLocal(local: LocalSnapshot): LookupResult {
    const applications: ApplicationRow[] = Object.entries(local.applied)
        .map(([jobId, iso]) => {
            const job = getJobs().find((item) => item.id === jobId);
            const at = new Date(iso);
            const pad = (value: number) => String(value).padStart(2, '0');
            return {
                jobId,
                title: job ? job.title : 'وظيفة',
                company: job ? job.company : '',
                date: `${pad(at.getDate())}/${pad(at.getMonth() + 1)}/${at.getFullYear()}`,
                stage: 'sent' as Stage,
            };
        })
        .sort((a, b) => (a.date < b.date ? 1 : -1));
    return { ok: true, name: local.name, applications };
}

// المتابعة بالكود.
export async function lookup(code: string, local: LocalSnapshot): Promise<LookupResult> {
    if (!String(code || '').trim()) return { ok: false, message: 'اكتب رقم الكود الأول.' };
    if (LOOKUP_URL) {
        const payload = await askServer({ code: String(code).trim().toUpperCase() });
        if (!payload) {
            return { ok: false, message: 'مش قادرين نوصل لبيانات التقديم دلوقتي. جرّب تاني بعد شوية.' };
        }
        if (payload.registered === false) {
            return { ok: true, name: '', applications: [] };
        }
        return { ok: true, name: payload.name || '', code: payload.code || String(code).toUpperCase(), applications: rowsFrom(payload) };
    }
    if (sameCode(code, local.code)) return fromLocal(local);
    return {
        ok: false,
        message: 'مفيش تقديمات بالكود ده على الجهاز اللي فاتح منه التطبيق. جرّب تفتح من نفس الموبايل اللي سجلت منه.',
    };
}

// المتابعة بالموبايل: الناس بتنسى الكود، والرقم مش بتنساه.
export async function byPhone(phone: string): Promise<LookupResult> {
    const digits = String(phone || '').replace(/[^0-9]/g, '');
    if (digits.length < 10) return { ok: false, message: 'اكتب رقم موبايل صحيح (11 رقم).' };
    if (!LOOKUP_URL) return { ok: false, message: 'المتابعة بالرقم مش متاحة دلوقتي. جرّب بالكود.' };
    const payload = await askServer({ action: 'byphone', phone: digits });
    if (!payload) return { ok: false, message: 'مش قادرين نوصل لبيانات التقديم دلوقتي. جرّب تاني بعد شوية.' };
    // البحث بالموبايل متوقف لحد ما يبقى فيه تحقق إن اللي بيدوّر صاحب الرقم.
    if (payload.lookupOff) {
        return { ok: false, message: 'المتابعة بالموبايل متوقفة مؤقتًا. تابع تقديماتك بكود التسجيل اللي ظهرلك وقت التسجيل، أو من «بياناتي».' };
    }
    // الخدمة بترجّع registered للسجل الموجود، وfound للتوافق مع النسخة القديمة.
    if (!payload.found && !payload.registered) {
        return { ok: false, message: 'الرقم ده مش مسجل عندنا. سجّل بياناتك الأول من «بياناتي»، وبعدها تقديماتك هتظهر هنا.' };
    }
    return { ok: true, name: payload.name || '', code: payload.code || '', applications: rowsFrom(payload) };
}

// وظايف الشركات المنشورة من الشيت (أمر jobs في السكربت). بترجع null لو الخدمة
// مش موجودة أو ردت بخطأ، عشان الزرار يعرف يقول «التحديث فشل» بصراحة.
export type SheetJob = {
    ref?: string;
    company?: string;
    contact?: string;
    phone?: string;
    email?: string;
    title?: string;
    place?: string;
    salary?: string;
    req?: string;
    date?: string;
    posted?: string;
    category?: string;
};

// نسخة مخزنة من آخر قراءة ناجحة: بتظهر فورًا عند الفتح، والشيت بيتقرا بعدها
// في الخلفية. الكاش مش بديل عن الشيت، هو بس عشان الفتح يبقى سريع.
const SHEET_CACHE = 'rezq.sheetjobs.v1';

export function cachedSheetJobs(): SheetJob[] {
    try {
        const raw = window.localStorage.getItem(SHEET_CACHE);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? (list as SheetJob[]) : [];
    } catch {
        return [];
    }
}

function saveSheetCache(rows: SheetJob[]) {
    try {
        window.localStorage.setItem(SHEET_CACHE, JSON.stringify(rows));
    } catch {
        /* التخزين مقفول */
    }
}

// ملف ثابت على نفس الموقع (jobs.json) بيتولد وقت النشر: بينزل مضغوط ~16 كيلو
// بدل 122 كيلو من Apps Script، فالتطبيق بيفتح أسرع بكتير. الشيت بيتقرا بعد كده
// في الخلفية عشان البيانات تفضل آخر حاجة.
// طلب واحد بس: التطبيق بينادي الملف من مكانين وقت الفتح (التحميل التلقائي
// وزرار التحديث)، وكان بينزّل نفس الملف مرتين على نت ضعيف.
let staticPromise: Promise<SheetJob[] | null> | null = null;
let staticAt = 0;
// وقت آخر تحديث حقيقي لملف الوظايف (savedAt جوّا jobs.json). التطبيق بيعرض
// الوقت ده بدل «آخر تحديث: الآن» بعد كل قراءة، عشان السطر يقول عمر البيانات
// الحقيقي مش وقت ما الصفحة فتحت.
let staticSavedAt: Date | null = null;

export function lastStaticSavedAt(): Date | null {
    return staticSavedAt;
}

export async function fetchStaticJobs(): Promise<SheetJob[] | null> {
    const now = Date.now();
    if (staticPromise && now - staticAt < 60000) return staticPromise;
    staticAt = now;
    staticPromise = fetchStaticJobsOnce();
    return staticPromise;
}

async function fetchStaticJobsOnce(): Promise<SheetJob[] | null> {
    if (typeof fetch !== 'function' || typeof document === 'undefined') return null;
    try {
        const url = new URL('jobs.json', document.baseURI).toString();
        for (const cache of ['no-cache', 'reload'] as RequestCache[]) {
            try {
                const response = await fetch(url, { cache });
                if (response.ok) {
                    const data = await response.json();
                    const rows = Array.isArray(data) ? data : data && Array.isArray(data.jobs) ? data.jobs : null;
                    if (rows && rows.length > 0) {
                        const stamp = data && typeof data.savedAt === 'string' ? new Date(data.savedAt) : null;
                        if (stamp && !Number.isNaN(stamp.getTime())) staticSavedAt = stamp;
                        return rows as SheetJob[];
                    }
                }
            } catch {
                /* بنجرب المحاولة التانية */
            }
        }
        console.warn('رزق السوايسة: ملف الوظايف الثابت (jobs.json) مش موجود أو فاضي.');
        return null;
    } catch {
        console.warn('رزق السوايسة: مش قادرين نحمّل jobs.json.');
        return null;
    }
}

export async function fetchSheetJobs(): Promise<SheetJob[] | null> {
    const data = await askServer({ action: 'jobs' });
    if (!data) return null;
    // التاب اللي التطبيق بيقرا منه مش موجود: بنقولها بصراحة في اللوج، ومش بنعرض
    // صفر وظايف كأنها الحقيقة.
    if (data.error === 'no-tab') {
        console.warn('رزق السوايسة: تاب «وظايف الشركات» مش موجود في الشيت — مفيش وظايف بتتقرا.');
        return null;
    }
    if (data.ok !== true || !Array.isArray(data.jobs)) return null;
    if (data.empty) {
        console.warn('رزق السوايسة: تاب «وظايف الشركات» موجود بس مفيهوش ولا صف «منشورة» — راجع عمود حالة النشر (N).');
    }
    const rows = data.jobs as SheetJob[];
    saveSheetCache(rows);
    return rows;
}


// ===== قسم «شغلني» =====
// الإعلانات بتتقرا وتتكتب في تاب «شغلني» في نفس الشيت، عن طريق نفس نقطة
// البيانات. مفيش أي كتابة في تاب الوظايف.

export type SeekerRow = {
    code: string;
    name: string;
    role: string;
    edu: string;
    years: string;
    area: string;
    phone: string;
    at: string;
    status: string;
};

export async function fetchSeekers(): Promise<SeekerRow[] | null> {
    const data = await askServer({ action: 'seekers' });
    if (!data || data.ok !== true || !Array.isArray((data as any).seekers)) return null;
    return ((data as any).seekers as SeekerRow[]).filter((row) => row && row.code);
}

export async function publishSeeker(row: Omit<SeekerRow, 'status'>): Promise<boolean> {
    const data = await askServer({ action: 'publishSeeker', ...row });
    return Boolean(data && data.ok === true);
}

export async function removeSeeker(code: string): Promise<boolean> {
    const data = await askServer({ action: 'removeSeeker', code });
    return Boolean(data && data.ok === true);
}
