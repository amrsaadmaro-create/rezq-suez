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
    | { ok: true; name: string; applications: ApplicationRow[] }
    | { ok: false; message: string };

// السطر الوحيد اللي بيتغيّر لما «متابعة» تتفتح على أي جهاز: رابط الخدمة اللي
// بتقرا صف الكود من كشف التسجيلات. فاضي معناها إن المتابعة شغالة على الجهاز
// اللي اتسجل منه بس، من غير أي خدمة.
export const LOOKUP_URL = '';

// الخدمة بترد بـ JSONP: اسم الدالة ثابت ومش بيتغيّر، والطلب بيتبعت كسكربت
// عشان الصفحة على GitHub Pages مش بتقدر تعمل طلب عادي لخدمة على نطاق تاني.
const CALLBACK_NAME = '__rezqStatusCallback';
const LOOKUP_TIMEOUT_MS = 8000;

type RemoteRow = { job?: string; jobId?: string; title?: string; company?: string; date?: string; status?: string };
type Payload = { applications?: RemoteRow[] };

function askServer(url: string, code: string): Promise<Payload | null> {
    return new Promise((resolve) => {
        if (typeof window === 'undefined' || typeof document === 'undefined') {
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
        const timer = window.setTimeout(() => finish(null), LOOKUP_TIMEOUT_MS);
        host[CALLBACK_NAME] = (data: Payload) => finish(data || { applications: [] });
        script.src = `${url}${url.includes('?') ? '&' : '?'}code=${encodeURIComponent(code)}`;
        script.async = true;
        script.onerror = () => finish(null);
        document.head.appendChild(script);
    });
}

export function stageFromText(value: string): Stage {
    const text = String(value || '').trim();
    if (text === 'تم مشاهدة ملفك') return 'viewed';
    if (text === 'تم القبول') return 'accepted';
    if (text === 'تم الرفض') return 'rejected';
    return 'sent';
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

// دالة واحدة بس لكل «متابعة»: الشاشة بتناديها، وهي اللي تقرر تقرا منين.
export async function lookup(code: string, local: LocalSnapshot): Promise<LookupResult> {
    if (!String(code || '').trim()) return { ok: false, message: 'اكتب رقم الكود الأول.' };
    if (LOOKUP_URL) {
        const payload = await askServer(LOOKUP_URL, String(code).trim().toUpperCase());
        if (!payload) {
            return { ok: false, message: 'مش قادرين نوصل لبيانات التقديم دلوقتي. جرّب تاني بعد شوية.' };
        }
        const rows = Array.isArray(payload.applications) ? payload.applications : [];
        const applications: ApplicationRow[] = rows.map((row) => {
            const jobId = row.job || row.jobId || '';
            const job = jobId ? getJobs().find((item) => item.id === jobId) : undefined;
            return {
                jobId,
                title: job ? job.title : row.title || 'وظيفة',
                company: job ? job.company : row.company || '',
                date: row.date || '',
                stage: stageFromText(row.status || ''),
            };
        });
        // الكود اللي مش مسجل بيرجع قايمة فاضية زي الكود المسجل اللي لسه ما قدّمش:
        // الحالتين رد عادي، مش خطأ.
        return { ok: true, name: '', applications };
    }
    // لحد ما الخدمة تتفتح: الكود بيتقري على الجهاز اللي اتسجل منه بس.
    if (sameCode(code, local.code)) return fromLocal(local);
    return {
        ok: false,
        message: 'مفيش تقديمات بالكود ده على الجهاز اللي فاتح منه التطبيق. جرّب تفتح من نفس الموبايل اللي سجلت منه.',
    };
}
