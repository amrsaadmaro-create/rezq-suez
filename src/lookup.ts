import { jobs } from './jobs';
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
            const job = jobs.find((item) => item.id === jobId);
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

type RemoteRow = { jobId?: string; title?: string; company?: string; date?: string; stage?: string };

// دالة واحدة بس لكل «متابعة»: الشاشة بتناديها، وهي اللي تقرر تقرا منين.
export async function lookup(code: string, local: LocalSnapshot): Promise<LookupResult> {
    if (!String(code || '').trim()) return { ok: false, message: 'اكتب رقم الكود الأول.' };
    if (LOOKUP_URL) {
        try {
            const response = await fetch(`${LOOKUP_URL}?code=${encodeURIComponent(String(code).trim())}`);
            const data = (await response.json().catch(() => null)) as
                | { ok?: boolean; name?: string; applications?: RemoteRow[]; message?: string }
                | null;
            if (!data || !data.ok) return { ok: false, message: (data && data.message) || 'مفيش تقديمات بالكود ده.' };
            const applications = (data.applications || []).map((row) => {
                const job = row.jobId ? jobs.find((item) => item.id === row.jobId) : undefined;
                return {
                    jobId: row.jobId || '',
                    title: job ? job.title : row.title || 'وظيفة',
                    company: job ? job.company : row.company || '',
                    date: row.date || '',
                    stage: stageFromText(row.stage || ''),
                };
            });
            return { ok: true, name: data.name || '', applications };
        } catch {
            return { ok: false, message: 'مش قادرين نوصل لبيانات التقديم دلوقتي. جرّب تاني بعد شوية.' };
        }
    }
    // لحد ما الخدمة تتفتح: الكود بيتقري على الجهاز اللي اتسجل منه بس.
    if (sameCode(code, local.code)) return fromLocal(local);
    return {
        ok: false,
        message: 'مفيش تقديمات بالكود ده على الجهاز اللي فاتح منه التطبيق. جرّب تفتح من نفس الموبايل اللي سجلت منه.',
    };
}
