// إرسال التسجيل أو التقديم على إيميل التطبيق من غير ما الزاير يفتح برنامج إيميل.
// Web3Forms: مفتاح عام بيتحط في الكود (مش سر)، والرسالة بتوصل على الإيميل المسجل.
export const WEB3FORMS_KEY = 'e375a11a-9ef5-4bfc-b02d-15b4449c7204';
const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 12000;

// المرجع لازم يطلع كامل دايمًا: لو الجزء الأخير فاضي (رقم ناقص) بنحط معرف
// مولّد بدل ما يطلع مرجع مقطوع زي RZ-APP-20261219-234150-.
export function refTail(segment: string) {
    const cleanSegment = String(segment || '').replace(/[^0-9A-Za-z-]/g, '').replace(/^-+|-+$/g, '');
    if (cleanSegment) return cleanSegment;
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `X${random}`;
}

export function stampRef(prefix: string, segment: string, at: Date) {
    const pad = (value: number) => String(value).padStart(2, '0');
    const stamp = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}-${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}`;
    return `${prefix}-${stamp}-${refTail(segment)}`;
}

// طلب تحديث وظيفة: بيسجل إن الوظيفة محتاجة تحقق تاني. الزرار مش بيقول إن الوظيفة
// لسه شغالة، بيبعت الطلب بس.
export function verificationRef(jobId: string, at: Date) {
    return stampRef('RZ-UPD', jobId, at);
}

// الصفحة المستضافة بتمنع أي طلب شبكة من جوه الصفحة (fetch بيرجع Failed to fetch
// حتى لو الخدمة شغالة). فلو الإرسال المباشر فشل، بنفتح تاب جديد فيه نفس الفورم
// ونبعته من هناك: التاب الجديد بيخرج من قيود الصفحة، والرسالة بتوصل فعلًا.
function escapeAttr(value: string) {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sendThroughPopup(payload: Record<string, string>, subject: string, replyto?: string) {
    if (typeof window === 'undefined') return false;
    const fields: Record<string, string> = {
        access_key: WEB3FORMS_KEY,
        subject,
        from_name: 'رزق السوايسة',
        ...(replyto ? { replyto } : {}),
        ...payload,
    };
    const inputs = Object.entries(fields)
        .map(([name, value]) => `<input type="hidden" name="${escapeAttr(name)}" value="${escapeAttr(String(value))}">`)
        .join('');
    const win = window.open('', '_blank');
    if (!win) return false;
    try {
        win.document.write(
            `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>بنبعت</title></head>` +
            `<body style="margin:0;padding:32px;background:#f7f3ea;color:#0e2a44;font-family:system-ui,sans-serif;text-align:center">` +
            `<p style="font-size:18px">بنبعت… لو الصفحة ما اتقفلتش لوحدها، اقفلها وارجع للتطبيق.</p>` +
            `<form id="rzq-form" method="POST" action="${ENDPOINT}">${inputs}</form>` +
            `<script>document.getElementById('rzq-form').submit();</script>` +
            `</body></html>`,
        );
        win.document.close();
        return true;
    } catch {
        return false;
    }
}

export async function postToInbox(
    payload: Record<string, string>,
    subject: string,
    replyto?: string,
    // allowPopup=false: ما نعتبرهاش ناجحة غير لو الخدمة ردّت بنجاح فعلي. مستخدمة
    // في «شغلني» عشان ما نقولش «اتنشر» وإحنا مش متأكدين إن الطلب وصل.
    options?: { allowPopup?: boolean },
): Promise<{ ok: boolean; message: string }> {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => controller?.abort(), TIMEOUT_MS);
    try {
        const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                access_key: WEB3FORMS_KEY,
                subject,
                from_name: 'رزق السوايسة',
                botcheck: '',
                ...(replyto ? { replyto } : {}),
                ...payload,
            }),
            ...(controller ? { signal: controller.signal } : {}),
        });
        const data = (await response.json().catch(() => null)) as { success?: boolean; message?: string } | null;
        return { ok: Boolean(data && data.success), message: data?.message || '' };
    } catch {
        if (options && options.allowPopup === false) {
            return { ok: false, message: 'الخدمة مردّتش' };
        }
        // مفيش شبكة من جوه الصفحة: بنبعت من تاب جديد بدل ما الرسالة تضيع.
        if (sendThroughPopup(payload, subject, replyto)) {
            return { ok: true, message: 'اتبعتت من تاب جديد' };
        }
        return { ok: false, message: 'مفيش اتصال بالخدمة' };
    } finally {
        clearTimeout(timer);
    }
}
