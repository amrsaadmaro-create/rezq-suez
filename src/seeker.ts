// إعلان «شغلني»: بيانات الشخص بتتحوّل لكود في اللينك نفسه، فصفحة الناشر تفتح
// عند أي حد من غير سيرفر (Apps Script واقف). الكود ده base64 للبيانات، ومفيش
// فيه أي حاجة الشخص مش سمح بيها.
import { newCode } from './code';

// طريقة التواصل اللي الناشر اختارها:
// show = الرقم بيتخزن في اللينك وبيظهر بعد ما الزائر يضغط «اطلب الرقم».
// message = الرقم بيتخزن عشان زرار «أرسل رسالة» يشتغل، بس مبيتعرضش كنص أبدًا.
// hide = الرقم بيتشال من اللينك خالص، ومفيش تواصل مباشر.
export type ContactMode = 'show' | 'message' | 'hide';

export type SeekerProfile = {
    name: string;
    phone: string;
    role: string;
    edu: string;
    years: string;
    field: string;
    area: string;
    salary: string;
    skills: string;
    bio: string;
    contact: ContactMode;
};

export const emptySeekerProfile: SeekerProfile = {
    name: '',
    phone: '',
    role: '',
    edu: '',
    years: '',
    field: '',
    area: '',
    salary: '',
    skills: '',
    bio: '',
    contact: 'show',
};

export type SeekerAd = {
    id: string;
    at: string;
    status: 'published' | 'paused';
    p: SeekerProfile;
};

export const CONTACT_OPTIONS: { value: ContactMode; label: string }[] = [
    { value: 'show', label: 'الرقم يظهر بعد الضغط' },
    { value: 'message', label: 'أرسل رسالة بس (الرقم مش بيظهر)' },
    { value: 'hide', label: 'الرقم مخفي تمامًا' },
];

export function cleanPhone(value: string) {
    return String(value || '').replace(/[^0-9]/g, '').slice(0, 11);
}

// الحقول اللي مينفعش ينشر من غيرها.
export function missingForAd(p: SeekerProfile): string[] {
    const missing: string[] = [];
    const words = String(p.name || '').trim().split(/\s+/).filter((word) => word.length > 1);
    if (words.length < 2) missing.push('الاسم');
    if (!/^01\d{9}$/.test(cleanPhone(p.phone))) missing.push('الموبايل');
    if (!String(p.role || '').trim()) missing.push('المهنة');
    // المؤهل والمجال والمنطقة بقت اختيارية: الإعلان اللي بيظهر للناس فيه الاسم
    // والمهنة والرقم بس، فمفيش داعي نجبر حد يكتب بيانات مش هتتعرض.
    return missing;
}

// مفاتيح قصيرة عشان اللينك يفضل قصير قدر الإمكان.
type Packed = {
    v: 1;
    i: string;
    t: string;
    n: string;
    ph?: string;
    r: string;
    e: string;
    y?: string;
    f: string;
    a: string;
    s?: string;
    k?: string;
    b?: string;
    c: ContactMode;
};

function toBase64Url(text: string) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string) {
    const base64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '==='.slice((base64.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

// كود الإعلان: البيانات بس، من غير رقم لو الناشر اختار «مخفي».
export function encodeAd(ad: SeekerAd): string {
    const p = ad.p;
    const packed: Packed = {
        v: 1,
        i: ad.id,
        t: ad.at,
        n: p.name.trim(),
        r: p.role.trim(),
        e: p.edu,
        f: p.field,
        a: p.area,
        c: p.contact,
    };
    if (p.contact !== 'hide') packed.ph = cleanPhone(p.phone);
    if (p.years) packed.y = String(p.years);
    if (p.salary.trim()) packed.s = p.salary.trim();
    if (p.skills.trim()) packed.k = p.skills.trim();
    if (p.bio.trim()) packed.b = p.bio.trim().slice(0, 400);
    return toBase64Url(JSON.stringify(packed));
}

export function decodeAd(code: string): SeekerAd | null {
    try {
        const data = JSON.parse(fromBase64Url(String(code || '').trim())) as Packed;
        if (!data || data.v !== 1 || !String(data.n || '').trim()) return null;
        const contact: ContactMode = data.c === 'message' || data.c === 'hide' ? data.c : 'show';
        return {
            id: String(data.i || ''),
            at: String(data.t || ''),
            status: 'published',
            p: {
                name: String(data.n || ''),
                phone: contact === 'hide' ? '' : cleanPhone(String(data.ph || '')),
                role: String(data.r || ''),
                edu: String(data.e || ''),
                years: String(data.y || ''),
                field: String(data.f || ''),
                area: String(data.a || ''),
                salary: String(data.s || ''),
                skills: String(data.k || ''),
                bio: String(data.b || ''),
                contact,
            },
        };
    } catch {
        return null;
    }
}

// لينك الإعلان الكامل، وينفع يتبعت لوحده في واتساب أو تليجرام.
export function adLink(code: string) {
    if (typeof window === 'undefined') return `#/seeker/${code}`;
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#/seeker/${code}`;
}

export function newAd(profile: SeekerProfile): SeekerAd {
    return { id: newCode(), at: new Date().toISOString(), status: 'published', p: { ...profile } };
}

// «منذ كام يوم» بالعربي، لتاريخ نشر الإعلان.
export function postedLabel(iso: string) {
    const at = Date.parse(iso);
    if (!Number.isFinite(at)) return '';
    const days = Math.floor((Date.now() - at) / 86400000);
    if (days <= 0) return 'النهاردة';
    if (days === 1) return 'امبارح';
    if (days <= 10) return `من ${days} يوم`;
    const date = new Date(at);
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
