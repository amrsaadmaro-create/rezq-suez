// عدّاد الزيارات: صف واحد مجمّع لكل جلسة، بدون أي بيانات شخصية.
// بيتحسب محليًا وبعدين بيتبعت مرة واحدة بعد ما الصفحة تخلص تحميل — لو الجهاز
// أوفلاين أو الخدمة مش موجودة، بنسيبها وبنمشي من غير ما نعطّل أي حاجة.
import { LOOKUP_URL } from './lookup';

const SESSION_KEY = 'rezq.visit.session.v1';
const CALLBACK = '__rezqStatusCallback';

export type VisitCounters = {
    sid: string;
    started: number;
    day: string;
    first: string;
    area: string;
    calls: number;
    whatsapps: number;
    emails: number;
    sent: boolean;
};

function localDay(at: number) {
    const d = new Date(at);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function read(): VisitCounters | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const value = JSON.parse(raw);
        return value && typeof value === 'object' ? (value as VisitCounters) : null;
    } catch {
        return null;
    }
}

function write(value: VisitCounters) {
    try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    } catch {
        /* التخزين مقفول: العدّاد بيسكت */
    }
}

function areaNow() {
    try {
        const raw = localStorage.getItem('rezq.profile.v2');
        const profile = raw ? JSON.parse(raw) : null;
        const area = profile && typeof profile.area === 'string' ? profile.area.trim() : '';
        return area.slice(0, 40);
    } catch {
        return '';
    }
}

function firstPageNow() {
    const hash = String(window.location.hash || '').replace(/^#/, '');
    if (!hash || !hash.startsWith('/')) return '/';
    if (hash.startsWith('/job/')) return '/job';
    if (hash.startsWith('/seeker/')) return '/seeker';
    return hash.split('?')[0].slice(0, 60);
}

function bodyOf(counters: VisitCounters) {
    return {
        action: 'visit',
        sid: counters.sid,
        day: counters.day,
        first: counters.first,
        area: counters.area,
        calls: String(counters.calls),
        whatsapps: String(counters.whatsapps),
    };
}

// إرسال JSONP زي باقي التطبيق: نفس الدالة الثابتة اللي الخدمة بترد بيها.
function sendJsonp(body: Record<string, string>) {
    return new Promise<boolean>((resolve) => {
        if (!LOOKUP_URL || typeof document === 'undefined') {
            resolve(false);
            return;
        }
        const host = window as unknown as Record<string, unknown>;
        const script = document.createElement('script');
        let settled = false;
        const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            try {
                delete host[CALLBACK];
            } catch {
                host[CALLBACK] = undefined;
            }
            if (script.parentNode) script.parentNode.removeChild(script);
            resolve(ok);
        };
        const timer = window.setTimeout(() => finish(false), 10000);
        host[CALLBACK] = (data: { ok?: boolean }) => finish(!!(data && data.ok));
        const query = Object.entries(body)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
            .join('&');
        script.src = `${LOOKUP_URL}?${query}&_t=${Date.now()}`;
        script.async = true;
        script.onerror = () => finish(false);
        document.head.appendChild(script);
    });
}

// إرسال مضمون وقت الخروج من الصفحة: sendBeacon بيمشي حتى لو الصفحة بتتقفل.
function sendBeacon(body: Record<string, string>) {
    try {
        if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return false;
        const blob = new Blob([JSON.stringify(body)], { type: 'text/plain;charset=UTF-8' });
        return navigator.sendBeacon(LOOKUP_URL, blob);
    } catch {
        return false;
    }
}

function flush(useBeacon: boolean) {
    const counters = read();
    if (!counters || counters.sent) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    counters.sent = true;
    write(counters);
    if (useBeacon && sendBeacon(bodyOf(counters))) return;
    void sendJsonp(bodyOf(counters));
}

// بتتنادى مرة واحدة وقت فتح التطبيق: بتجهّز الجلسة وبتسلّم الصف بعد ما الصفحة تستقر.
export function trackVisit() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    let counters = read();
    if (!counters) {
        const started = Date.now();
        counters = {
            sid: `${started.toString(36)}${Math.random().toString(36).slice(2, 10)}`,
            started,
            day: localDay(started),
            first: firstPageNow(),
            area: '',
            calls: 0,
            whatsapps: 0,
            emails: 0,
            sent: false,
        };
        write(counters);
        // المنطقة بتتقرا بعد ما البيانات تتحمّل، مش في أول لحظة.
        window.setTimeout(() => {
            const current = read();
            if (current && !current.area) {
                current.area = areaNow();
                write(current);
            }
        }, 6000);
    }
    const onLeave = () => flush(true);
    window.addEventListener('pagehide', onLeave);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') onLeave();
    });
    // شبكة أمان لو المستخدم ساب الصفحة مفتوحة: صف واحد بس، والخدمة بترفض التكرار بنفس الجلسة.
    window.setTimeout(() => flush(false), 45000);
}

// ضغطة على «كلّم» أو «واتساب»: بتتجمّع في الجلسة وبتتبعت مع نفس الصف.
export function trackTap(kind: 'call' | 'whatsapp' | 'email') {
    const counters = read();
    if (!counters) return;
    if (kind === 'call') counters.calls += 1;
    else if (kind === 'whatsapp') counters.whatsapps += 1;
    else counters.emails += 1;
    write(counters);
}

export type VisitStats = {
    ok: boolean;
    empty?: boolean;
    today: number;
    week: number;
    total: number;
    calls: number;
    whatsapps: number;
    areas: { name: string; count: number }[];
};

export const EMPTY_STATS: VisitStats = { ok: false, today: 0, week: 0, total: 0, calls: 0, whatsapps: 0, areas: [] };

// قراية الأرقام المجمّعة لصفحة «أرقام التطبيق».
export async function fetchVisitStats(): Promise<VisitStats> {
    if (!LOOKUP_URL || typeof document === 'undefined') return EMPTY_STATS;
    const host = window as unknown as Record<string, unknown>;
    return new Promise<VisitStats>((resolve) => {
        const script = document.createElement('script');
        let settled = false;
        const finish = (value: VisitStats) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            try {
                delete host[CALLBACK];
            } catch {
                host[CALLBACK] = undefined;
            }
            if (script.parentNode) script.parentNode.removeChild(script);
            resolve(value);
        };
        const timer = window.setTimeout(() => finish(EMPTY_STATS), 12000);
        host[CALLBACK] = (data: Partial<VisitStats> & { ok?: boolean }) => {
            if (!data || !data.ok) {
                finish(EMPTY_STATS);
                return;
            }
            finish({
                ok: true,
                empty: !!data.empty,
                today: Number(data.today) || 0,
                week: Number(data.week) || 0,
                total: Number(data.total) || 0,
                calls: Number(data.calls) || 0,
                whatsapps: Number(data.whatsapps) || 0,
                areas: Array.isArray(data.areas) ? data.areas.slice(0, 5).map((item) => ({ name: String(item.name || ''), count: Number(item.count) || 0 })) : [],
            });
        };
        script.src = `${LOOKUP_URL}?action=stats&_t=${Date.now()}`;
        script.async = true;
        script.onerror = () => finish(EMPTY_STATS);
        document.head.appendChild(script);
    });
}
