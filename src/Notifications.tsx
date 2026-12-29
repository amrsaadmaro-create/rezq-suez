import React from 'react';
import { Group, Paragraph, Text, useLocalState } from './kit';
import { Job } from './jobs';
import { go } from './nav';

export type NotifKind = 'job' | 'area' | 'status';
export type Notif = { id: string; kind: NotifKind; title: string; body: string; at: number; read: boolean };
export type NotifPrefs = { newJobs: boolean; areaJobs: boolean; status: boolean; company: boolean };

export const DEFAULT_PREFS: NotifPrefs = { newJobs: true, areaJobs: true, status: true, company: true };
const SEEN_KEY = 'rezq.notif.seen.v1';
// آخر مرة فتح الإشعارات + أول مرة شفنا فيها كل وظيفة: على الأساس ده بيتحسب
// «وظايف جديدة من آخر زيارة»، والرقم بيتصفّر لما يتفتح. مفيش رقم ثابت للأبد.
export const NOTIF_KEY = 'rezq.notif.v1';
const KNOWN_KEY = 'rezq.jobs.known.v1';

// الشارة معناها حاجة واحدة: عدد الوظايف اللي ظهرت بعد آخر مرة فتحت الإشعارات.
// بنخزّن آخر قايمة شافها، والعدد بيتحسب منها. أول مرة = صفر، ولما يفتح الإشعارات
// بيتصفّر، ومفيش رقم ثابت بيقعد للأبد.
function readKnown(): string[] | null {
    try {
        const raw = localStorage.getItem(KNOWN_KEY);
        if (!raw) return null;
        const list = JSON.parse(raw);
        return Array.isArray(list) ? list : null;
    } catch {
        return null;
    }
}

export function newJobsCount(jobs: Job[]): number {
    const open = jobs.filter((job) => job.status !== 'closed');
    const known = readKnown();
    if (!known) {
        markJobsSeen(jobs);
        return 0;
    }
    const set = new Set(known);
    return open.filter((job) => !set.has(job.id)).length;
}

export function markJobsSeen(jobs: Job[]) {
    try {
        const ids = jobs.filter((job) => job.status !== 'closed').map((job) => job.id).slice(-2000);
        localStorage.setItem(KNOWN_KEY, JSON.stringify(ids));
    } catch {
        /* ignore */
    }
}

export function readNotifs(): Notif[] {
    try {
        const raw = localStorage.getItem(NOTIF_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

export function writeNotifs(items: Notif[]) {
    try {
        localStorage.setItem(NOTIF_KEY, JSON.stringify(items.slice(0, 40)));
    } catch {
        /* ignore */
    }
}

export function useNotifs() {
    return useLocalState<Notif[]>('rezq.notif.v1', []);
}

export function useNotifPrefs() {
    return useLocalState<NotifPrefs>('rezq.notif.prefs.v1', DEFAULT_PREFS);
}

export function seedJobNotifs(jobs: Job[], area: string, prefs: NotifPrefs, add: (items: Notif[]) => void) {
    let seen: string[] = [];
    let firstTime = true;
    try {
        const raw = localStorage.getItem(SEEN_KEY);
        if (raw) {
            seen = JSON.parse(raw);
            firstTime = false;
        }
    } catch {
        seen = [];
    }
    const seenSet = new Set(seen);
    const fresh = jobs.filter((job) => job.status !== 'closed' && !seenSet.has(job.id));
    if (fresh.length === 0) return;
    try {
        localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, ...fresh.map((job) => job.id)].slice(-500)));
    } catch {
        /* التخزين مقفول: منسجّلش حاجة والساعة تفضل ماشية */
    }
    if (firstTime) return;
    // إشعار واحد مجمّع بدل إشعار لكل وظيفة: ١٠٠ وظيفة جديدة كانت بتعمل ١٠٠ سطر
    // في القايمة، فالمستخدم ما كانش بيشوف حاجة. السطر بيقول العدد وأول ٣ أسماء.
    const items: Notif[] = [];
    const at = Date.now();
    const brief = (list: Job[]) => {
        const head = list.slice(0, 3).map((job) => `${job.title} — ${job.company}`).join(' · ');
        return list.length > 3 ? `${head} · و${list.length - 3} كمان` : head;
    };
    if (prefs.newJobs && fresh.length > 0) {
        items.push({
            id: `jobs-${at}`,
            kind: 'job',
            title: fresh.length === 1 ? 'وظيفة جديدة' : `${fresh.length} وظيفة جديدة`,
            body: brief(fresh),
            at,
            read: false,
        });
    }
    if (prefs.areaJobs && area) {
        const inArea = fresh.filter((job) => job.areas.includes(area as never));
        if (inArea.length > 0) {
            items.push({
                id: `area-${at}`,
                kind: 'area',
                title: inArea.length === 1 ? `وظيفة جديدة في ${area}` : `${inArea.length} وظيفة جديدة في ${area}`,
                body: brief(inArea),
                at,
                read: false,
            });
        }
    }
    if (items.length > 0) writeNotifs([...items, ...readNotifs()]);
}

// تغيّر حالة الطلب: بنقارن الحالة اللي جاية من الشيت بآخر حالة عرفناها.
export function statusNotifs(rows: { jobId: string; title: string; stage: string }[]) {
    let stored: Record<string, string> = {};
    try {
        stored = JSON.parse(localStorage.getItem(STAGE_KEY) || '{}');
    } catch {
        stored = {};
    }
    const items: Notif[] = [];
    const next = { ...stored };
    rows.forEach((row) => {
        if (!row.jobId) return;
        const before = stored[row.jobId];
        next[row.jobId] = row.stage;
        if (!before || before === row.stage) return;
        const label = row.stage === 'accepted' ? 'تم القبول' : row.stage === 'rejected' ? 'تم الرفض' : row.stage === 'viewed' ? 'تم مشاهدة ملفك' : 'تم التقديم';
        items.push({ id: `status-${row.jobId}-${Date.now()}`, kind: 'status', title: 'تغيّرت حالة طلبك', body: `${row.title} — ${label}`, at: Date.now(), read: false });
    });
    try {
        localStorage.setItem(STAGE_KEY, JSON.stringify(next));
    } catch {
        /* ignore */
    }
    if (items.length > 0) add(items);
}

export function timeText(at: number) {
    const diff = Date.now() - at;
    const mins = Math.round(diff / 60000);
    if (mins < 1) return 'دلوقتي';
    if (mins < 60) return `من ${mins} دقيقة`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `من ${hours} ساعة`;
    const days = Math.round(hours / 24);
    return `من ${days} يوم`;
}

// جرس الإشعارات في الهيدر: نقطة ذهبية بعدد الجديد.
export function NotifBell({ unread, onClick }: { unread: number; onClick: () => void }) {
    return (
        <button type="button" className="notif-bell" onClick={onClick} aria-label={unread > 0 ? `الإشعارات، ${unread} جديد` : 'الإشعارات'}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15L18 15.5Z" />
                <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
            </svg>
            {/* سقف للرقم: ٩+ بدل ١٠٢، عشان الشارة تفضل شارة مش لوحة أرقام. */}
            {unread > 0 ? <span className="notif-dot" dir="ltr">{unread > 9 ? '9+' : unread}</span> : null}
        </button>
    );
}

export function NotifSheet({ items, onClose, onRead }: { items: Notif[]; onClose: () => void; onRead: () => void }) {
    const unread = items.filter((item) => !item.read).length;
    return (
        <div className="menu-overlay" role="dialog" aria-modal="true" aria-label="الإشعارات" onClick={onClose}>
            <div className="menu-sheet notif-sheet" onClick={(event) => event.stopPropagation()}>
                <div className="notif-head">
                    <h2 className="notif-title">الإشعارات</h2>
                    <button type="button" className="menu-close-x" onClick={onClose} aria-label="إغلاق">×</button>
                </div>
                {items.length === 0 ? (
                    <p className="notif-empty">مفيش إشعارات لسه. أول ما تنزل وظيفة جديدة في مجالك أو منطقتك، أو تتغير حالة طلبك، هتلاقيها هنا.</p>
                ) : (
                    <div className="notif-list">
                        {items.slice(0, 30).map((item) => (
                            <article key={item.id} className={item.read ? 'notif-row' : 'notif-row is-new'}>
                                <div className="notif-row-head">
                                    <b>{item.title}</b>
                                    <span className="notif-time">{timeText(item.at)}</span>
                                </div>
                                <p>{item.body}</p>
                            </article>
                        ))}
                    </div>
                )}
                <div className="notif-actions">
                    {unread > 0 ? (
                        <button type="button" className="ft-cta" onClick={onRead}>تحديد كمقروء</button>
                    ) : null}
                    <button type="button" className="btn-outline-wide" onClick={() => { onClose(); go('/notif-settings'); }}>إعدادات الإشعارات</button>
                </div>
            </div>
        </div>
    );
}

const OPTIONS: { key: keyof NotifPrefs; label: string; note: string }[] = [
    { key: 'newJobs', label: 'وظايف جديدة', note: 'أي وظيفة جديدة تنزل في التطبيق' },
    { key: 'areaJobs', label: 'وظايف في منطقتي', note: 'وظيفة نزلت في المنطقة اللي ساكن فيها' },
    { key: 'status', label: 'تغيّر حالة طلباتي', note: 'لما الشركة تشوف ملفك أو تنزل قرار' },
    { key: 'company', label: 'رد الشركة', note: 'لما الشركة ترد على تقديمك من صفحة الشركة' },
];

// صفحة إعدادات الإشعارات: مربعات اختيار، والحفظ فوري.
export function NotifSettings() {
    const [prefs, setPrefs] = useNotifPrefs();
    return (
        <Group label="إعدادات الإشعارات" heading>
            <Text>
                <Paragraph>اختار اللي تحب يوصلك. الإشعارات بتظهر جوه التطبيق في الجرس فوق، مش على الموبايل نفسه.</Paragraph>
            </Text>
            <div className="notif-opts">
                {OPTIONS.map((option) => {
                    const on = prefs[option.key];
                    return (
                        <button
                            key={option.key}
                            type="button"
                            className={on ? 'notif-opt is-on' : 'notif-opt'}
                            aria-pressed={on}
                            onClick={() => setPrefs({ ...prefs, [option.key]: !on })}
                        >
                            <span className="notif-box" aria-hidden="true">{on ? '✓' : ''}</span>
                            <span className="notif-opt-text">
                                <b>{option.label}</b>
                                <small>{option.note}</small>
                            </span>
                        </button>
                    );
                })}
            </div>
            <button type="button" className="btn-outline-wide" onClick={() => go('/')}>رجوع للموقع</button>
        </Group>
    );
}
