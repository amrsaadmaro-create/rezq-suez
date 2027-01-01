import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { checkBuild, reloadNow } from './build';
import { eduBucketOf, fitOf, rankJobs as rankJobsByFit } from './fit';
import { FitScreen, useFit } from './Fit';
import {
    BackBar,
    ButtonLink,
    Callout,
    Caption,
    CopyButton,
    FileButton,
    FileCard,
    Group,
    Header,
    Link,
    Paragraph,
    Row,
    Rows,
    Text,
    TextField,
} from './kit';
import { AREA_LIST, AREA_FILTERS, PLACE_UNKNOWN, FIELD_LIST, normalizeField, postedAgeDays, areaText, checkedOf, getLastLoadedAt, getBootMeta, inlineSeeded, loadApprovedJobs, loadFirstJobs, loadJobDetails, replaceSheetJobs, previewSheetJobs, publicSource, shortSalary, useJobs, Job } from './jobs';
import { verificationRef, postToInbox } from './send';
import { fetchStaticJobs, lastStaticSavedAt } from './lookup';
import { JobCrashCard, JobPage, shortDate } from './JobPage';
import { Rating } from './Rating';
import { SeekersList } from './Seekers';
import { trackVisit } from './visits';
import { canSuggest, channelFor, foldArabic, mailLink, rankJobs as rankJobsByProfile, useApplications, useProfile, verificationAgeDays } from './store';
import { useLocalState } from './kit';
import { NAV_EVENT, go } from './nav';
import { ErrorBoundary, QuietBoundary } from './ErrorBoundary';
import { appLink, inAppBrowser } from './webview';
import { FieldIcon } from './icons';
import { Onboarding } from './Onboarding';
import { InstallButton } from './pwa';
import { Menu } from './Menu';
import { LazyAppStats, LazyComplaint, LazyContact, LazyFaq, LazyFit, LazyFollow, LazyInstall, LazyMyCv, LazyPrivacy, LazyRegister, LazySeekerPage, LazySeekers, LazyEmployer } from './lazy';
import { NotifBell, NotifSettings, NotifSheet, markJobsSeen, newJobsCount, readNotifs, seedJobNotifs, useNotifPrefs, useNotifs } from './Notifications';

const ALL = 'الكل';

// القايمة بتيجي من useJobs عشان الوظايف اللي نزلت من ملف approved-jobs.json
// تظهر من غير بناء جديد، والعدّاد يتحسب منها وقت الرسم.
// الأحدث الأول، والوظايف المقفولة بتنزل آخر القايمة عشان ما تزحمش المتاحة.
function newestFirst(list: Job[]) {
    return [...list].sort((a, b) => {
        const closedA = a.status === 'closed' ? 1 : 0;
        const closedB = b.status === 'closed' ? 1 : 0;
        if (closedA !== closedB) return closedA - closedB;
        return a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0;
    });
}

// قايمة المجالات واحدة على مستوى التطبيق كله (FIELD_LIST): نفسها في البيانات
// وفي فورم الباحث وفي فورم الشركات وفي «مناسب ليك»، فأي مجال في الشيت بيلاقي اسم واحد.
function categoryList(list: Job[]) {
    return [ALL, ...Array.from(new Set([...FIELD_LIST, ...list.map((job) => normalizeField(job.category))]))];
}
const edus = [ALL, 'مؤهل عالي', 'مؤهل متوسط', 'بدون مؤهل', 'غير محدد'];


// التقديم مجاني في النسخة الأولى. بوابة الدفع (50 جنيه) بتتحط في مكان واحد:
// في صفحة الوظيفة قبل خطوات التقديم. الكارت والفلترة مش محتاجين أي تغيير وقتها.

function FilterTable({
    label,
    options,
    value,
    counts,
    onChange,
    withIcons,
    twoColumns,
    tiles,
}: {
    label: string;
    options: string[];
    value: string;
    counts: Record<string, number>;
    onChange: (next: string) => void;
    withIcons?: boolean;
    twoColumns?: boolean;
    tiles?: boolean;
}) {
    // شبكة مربعات متساوية زي التطبيقات الاحترافية: أيقونة في النص، الاسم تحتها،
    // والعدد في شارة صغيرة. كل مربع بنفس العرض والارتفاع.
    if (tiles) {
        return (
            <div className="sj-field">
                <span className="sj-label">{label}</span>
                <div className="sj-tiles" role="group" aria-label={label}>
                    {options.map((option) => {
                        const on = value === option;
                        return (
                            <button
                                key={option}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                className={on ? 'sj-tile is-on' : 'sj-tile'}
                                onClick={() => onChange(option)}
                            >
                                <span className="sj-tile-icon">
                                    {option === ALL ? (
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <rect x="3.4" y="3.4" width="7" height="7" rx="1.6" />
                                            <rect x="13.6" y="3.4" width="7" height="7" rx="1.6" />
                                            <rect x="3.4" y="13.6" width="7" height="7" rx="1.6" />
                                            <rect x="13.6" y="13.6" width="7" height="7" rx="1.6" />
                                        </svg>
                                    ) : withIcons ? (
                                        <FieldIcon category={option} size={22} />
                                    ) : (
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
                                            <circle cx="12" cy="10" r="2.6" />
                                        </svg>
                                    )}
                                </span>
                                <span className="sj-tile-name">{option}</span>
                                <span className="sj-tile-count">{counts[option] ?? 0}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }
    return (
        <div className="sj-field">
            <span className="sj-label">{label}</span>
            <div className={twoColumns ? 'sj-ftable two-col' : 'sj-ftable'} role="group" aria-label={label}>
                {options.map((option) => {
                    const on = value === option;
                    return (
                        <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            className={`${on ? 'sj-frow is-on' : 'sj-frow'}${twoColumns && option === ALL ? ' full' : ''}`}
                            onClick={() => onChange(option)}
                        >
                            <span className="sj-frow-name">
                                {withIcons && option !== ALL ? <FieldIcon category={option} size={17} /> : null}
                                <span>{option}</span>
                            </span>
                            <span className="sj-frow-count">{counts[option] ?? 0}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// اسم الشركة على الكارت بيتقصّر: القوس الطويل («الاسم مش مذكور في الإعلان»)
// بيتشال، والاسم الطويل بيتقصّر بسطرين. التفصيل الكامل جوه صفحة الوظيفة.
export function shortCompany(name: string) {
    // الكارت بياخد اسم الشركة لوحده. الأقواس والتفاصيل اللي بعد الاسم
    // («— باستثمار صيني»، «- فرع السخنة») بتتشال، والتفصيل الكامل بيفضل جوه صفحة الوظيفة.
    const clean = String(name || '')
        .replace(/\([^)]*\)/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const out = (clean || String(name || '').trim())
        .split(/\s*[—–-]\s*|\s+باستثمار\s+|\s+فرع\s+/)[0]
        .replace(/\s+/g, ' ')
        .trim();
    if (out.length <= 34) return out;
    // أطول من سطرين: بنقص عند آخر كلمة قبل الحد وبنحط «…»، والاسم الكامل في صفحة الوظيفة.
    const cut = out.slice(0, 34);
    const at = cut.lastIndexOf(' ');
    return `${(at > 12 ? cut.slice(0, at) : cut).trim()}…`;
}

function JobCard({ job, appliedOn, onOpen, reasons }: { job: Job; appliedOn?: string; onOpen: (id: string) => void; reasons?: string[] }) {
    const [asked, setAsked] = useState(false);
    // شارة «مناسب ليك» على نفس الكارت في قايمة الوظايف: الوظيفة بتفضل مكانها،
    // والشارة بتقول إنها داخلة في الترشيح حسب المؤهلات.
    const [fitCard] = useFit();
    const fitBadge = fitCard.done && fitOf(job, fitCard).matched;
    const applyChannel = channelFor(job);
    const age = verificationAgeDays(checkedOf(job).iso);

    function askForCheck() {
        const at = new Date();
        setAsked(true);
        void postToInbox(
            {
                'المرجع': verificationRef(job.id, at),
                'رقم الوظيفة': job.id,
                'الوظيفة': job.title,
                'الشركة': job.company,
                'لينك الإعلان': publicSource(job),
                'آخر تحقق': checkedOf(job).iso,
                'التاريخ': `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')} ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`,
            },
            `تحديث وظيفة رزق السوايسة — ${verificationRef(job.id, at)}`,
        );
    }

    return (
        <article className="sj-card">
            <div className="sj-card-title">
                <span className="sj-card-icon"><FieldIcon category={job.category} size={20} /></span>
                <div>
                    <h3 className="sj-title">{job.title}</h3>
                    <p className="sj-company">{shortCompany(job.company)}</p>
                </div>
            </div>
            <div className="sj-tags">
                <span className="sj-tag sj-place">{areaText(job)}</span>
                <span className="sj-tag">{job.category}</span>
                {job.openings && job.openings > 1 ? <span className="sj-tag">العدد المطلوب {job.openings}</span> : null}
                <span className={appliedOn ? 'sj-status is-done' : job.status === 'closed' ? 'sj-status is-closed' : 'sj-status is-open'}>
                    <span className="sj-dot" aria-hidden="true" />
                    {appliedOn ? 'تم التسجيل' : job.status === 'closed' ? 'الإعلان مقفول' : 'الإعلان مفتوح'}
                </span>
                {fitBadge ? <span className="sj-tag sj-fit-badge">مناسب ليك</span> : null}
                {age > 14 ? <span className="sj-tag sj-stale">محتاجة تحقق (آخر تحقق من {age} يوم)</span> : null}
            </div>
            {reasons && reasons.length > 0 ? (
                <div className="sj-tags">
                    {reasons.map((reason) => <span key={reason} className="sj-tag sj-why">{reason}</span>)}
                </div>
            ) : null}
            {/* الكارت مختصر: المرتب بس. باقي التفاصيل (الشروط، تاريخ التحقق، الإعلان
                الأصلي) في صفحة الوظيفة عشان الكارت ما يبقاش مزحوم على الموبايل. */}
            <div className="sj-facts">
                <div className="sj-fact">
                    <span className="sj-k">الراتب</span>
                    <span className={job.salaryKnown ? 'sj-v sj-salary' : 'sj-v'}>{shortSalary(job.salary)}</span>
                </div>
            </div>
            <div className="sj-actions">
                {job.status === 'closed' ? (
                    <FileButton variant="secondary" compact onClick={() => onOpen(job.id)}>شوف التفاصيل</FileButton>
                ) : (
                    <>
                        {/* مفيش تقديم من التطبيق: رقم/إيميل الإعلان بيتكتب كنص عادي،
                            والزرار الوحيد اللي بيفتح حاجة هو لينك الإعلان الأصلي. */}
                        {applyChannel.kind === 'phone' ? (
                            <div className="sj-contact" dir="ltr">{applyChannel.phone}</div>
                        ) : applyChannel.kind === 'email' ? (
                            // الإيميل الطويل بيلفّ عند علامة @ بدل ما يتقطع في نص الكلمة.
                            <div className="sj-contact" dir="ltr">{applyChannel.address.replace(/@/g, '@\u200B')}</div>
                        ) : null}
                        {!job.sourceIsSheet && publicSource(job) ? (
                            <ButtonLink href={publicSource(job)} variant="secondary" compact>
                                {job.cta || 'افتح الإعلان'}
                            </ButtonLink>
                        ) : null}
                        <FileButton variant="primary" compact onClick={() => onOpen(job.id)}>
                            التفاصيل
                        </FileButton>
                    </>
                )}
            </div>
        </article>
    );
}


// أيقونات مربعة الشكل للاختصارات، بنفس خط الشريط السفلي.
function Glyph({ icon, size = 22 }: { icon: string; size?: number }) {
    const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    if (icon === 'jobs') return <svg {...common}><rect x="3" y="7.4" width="18" height="12.4" rx="2" /><path d="M9 7.4V5.8A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.8v1.6" /></svg>;
    if (icon === 'plus') return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    if (icon === 'docs') return <svg {...common}><rect x="5" y="3.6" width="14" height="16.8" rx="2" /><path d="M8.6 9h6.8M8.6 13h6.8M8.6 17h4" /></svg>;
    if (icon === 'building') return <svg {...common}><path d="M4 20V6.4L12 4l8 2.4V20" /><path d="M9 20v-5h6v5" /></svg>;
    return <svg {...common}><path d="M4 10.5 12 4l8 6.5V20H4z" /></svg>;
}

// الرئيسية: اختصارات سريعة وأحدث الوظايف، والفلترة كلها في صفحة «الوظايف».
function HomeStrip({ total }: { total: number }) {
    const tiles = [
        { label: 'الوظايف', note: `${total} وظيفة متاحة`, path: '/jobs', icon: 'jobs' },
        { label: 'شغلني', note: 'كارت CV كامل', path: '/seekers', icon: 'plus' },
        { label: 'تقديماتي', note: 'تتبع طلباتك', path: '/follow', icon: 'docs' },
        { label: 'للشركات', note: 'انشر وظيفتك مجانًا', path: '/employer', icon: 'building' },
    ];
    return (
        <Group label="ابدأ من هنا" heading>
            <div className="home-tiles">
                {tiles.map((tile) => (
                    <button key={tile.path} type="button" className="home-tile" onClick={() => go(tile.path)}>
                        <span className="home-tile-icon" aria-hidden="true"><Glyph icon={tile.icon} /></span>
                        <span className="home-tile-label">{tile.label}</span>
                        <span className="home-tile-note">{tile.note}</span>
                    </button>
                ))}
            </div>
        </Group>
    );
}


// شريط المنطقة: بيقول اسم المنطقة اللي في «بياناتي» وبيفتح قايمة المناطق.
function AreaBar({ area, onChange }: { area: string; onChange: (value: string) => void }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="area-bar">
            <button type="button" className="area-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.4" />
                </svg>
                <span className="area-name">{area} - محافظة السويس - مصر</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={open ? 'M6 14l6-6 6 6' : 'M6 10l6 6 6-6'} />
                </svg>
            </button>
            {open ? (
                <div className="area-menu" role="listbox" aria-label="المنطقة">
                    {AREA_LIST.map((name) => (
                        <button
                            key={name}
                            type="button"
                            role="option"
                            aria-selected={name === area}
                            className={name === area ? 'area-opt is-on' : 'area-opt'}
                            onClick={() => { onChange(name); setOpen(false); }}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

// بانر واحد في النص، بيتحرك كل ٤ ثواني بين ٣ رسايل قصيرة، بألوان الهوية بس.
const BANNERS: { text: string; sub: string; path: string }[] = [
    { text: 'انشر وظيفتك مجانًا', sub: 'للشركات', path: '/employer' },
    { text: 'وظايف جديدة كل يوم', sub: 'شوف الوظايف', path: '/jobs' },
];

function HomeBanner() {
    const [index, setIndex] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setIndex((value) => (value + 1) % BANNERS.length), 4000);
        return () => clearInterval(timer);
    }, []);
    const item = BANNERS[index];
    return (
        <button type="button" className="home-banner" onClick={() => go(item.path)} aria-label={`${item.text} — ${item.sub}`}>
            <span className="hb-main">
                <span className="hb-text">{item.text}</span>
                <span className="hb-sub">{item.sub}</span>
            </span>
            <span className="hb-dots" aria-hidden="true">
                {BANNERS.map((banner, dot) => (
                    <span key={banner.path} className={dot === index ? 'hb-dot is-on' : 'hb-dot'} />
                ))}
            </span>
        </button>
    );
}


// كارت QR للتطبيق: بيتفتح من «القائمة». الصورة من خدمة QR عامة، والبيانات
// الوحيدة اللي بتروح لها هي لينك التطبيق نفسه.
function QrCard({ link, onClose }: { link: string; onClose: () => void }) {
    const src = `https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=12&data=${encodeURIComponent(link)}`;
    return (
        <div className="menu-overlay" role="dialog" aria-modal="true" aria-label="كارت QR" onClick={onClose}>
            <div className="qr-card" onClick={(event) => event.stopPropagation()}>
                <h3 className="qr-title">كارت QR للتطبيق</h3>
                <p className="qr-lead">أي حد يصوّره بكاميرا الموبايل يفتح التطبيق على طول.</p>
                <img className="qr-img" src={src} alt="QR للتطبيق" width={240} height={240} />
                <CopyButton text={link} label="انسخ لينك التطبيق" />
                <button type="button" className="sj-link" onClick={onClose}>إغلاق</button>
            </div>
        </div>
    );
}

function JobsPage({ home, onJobView, onShownCount }: { home?: boolean; onJobView?: (open: boolean) => void; onShownCount?: (count: number | null) => void }) {
    const [openJob, setOpenJob] = useState<string | null>(null);

    // فتح صفحة وظيفة بيبقى خطوة في تاريخ المتصفح: زرار الرجوع في الموبايل
    // بيرجّع للقايمة بدل ما يقفل التطبيق.
    function openJobPage(id: string) {
        try {
            // اللينك بيبقى #/job/<id> عشان ينفع يتبعت في واتساب ويفتح نفس الوظيفة.
            window.history.pushState({ rezqJob: id }, '', `#/job/${encodeURIComponent(id)}`);
        } catch {
            /* لو المتصفح رافض، بنفتح عادي */
        }
        setOpenJob(id);
    }

    function closeJobPage() {
        const state = window.history.state as { rezqJob?: string } | null;
        if (state && state.rezqJob) {
            window.history.back();
            return;
        }
        setOpenJob(null);
        try {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        } catch {
            /* ignore */
        }
    }

    // لينك #/job/<id> بيفتح الوظيفة على طول (اللينك اللي بيتبعت في واتساب).
    function jobIdFromHash() {
        const match = String(window.location.hash || '').match(/^#\/job\/(.+)$/);
        return match ? decodeURIComponent(match[1]) : null;
    }

    useEffect(() => {
        function onPop() {
            setOpenJob(jobIdFromHash());
        }
        const fromHash = jobIdFromHash();
        if (fromHash) setOpenJob(fromHash);
        window.addEventListener('popstate', onPop);
        // اللينك #/job/<id> اللي جاي من شاشة «مناسب ليك» بيفتح الوظيفة على طول.
        window.addEventListener('hashchange', onPop);
        return () => {
            window.removeEventListener('popstate', onPop);
            window.removeEventListener('hashchange', onPop);
        };
    }, []);
    const [apps, setApps] = useApplications();
    const [query, setQuery] = useState('');
    const [area, setArea] = useState(ALL);
    const [category, setCategory] = useState(ALL);
    const [edu, setEdu] = useState(ALL);
    const [salaryOnly, setSalaryOnly] = useState(ALL);
    // فلتر «المناسب ليّا»: بيعتمد على المؤهلات اللي المستخدم كتبها في شاشة «مناسب ليك».
    const [fitOnly, setFitOnly] = useState(ALL);
    // تبويب «وظايف / بيدوّروا على شغل»: نفس الصفحة بتعرض النوعين.
    const [browse, setBrowse] = useState<'jobs' | 'seekers'>('jobs');
    // شيت «كل الفلاتر»: مقفول في الأول، وبيتفتح من صف الفلتر.
    const [sheet, setSheet] = useState(false);
    // تبويب قسم «الوظايف المتاحة» في الرئيسية: بالمناطق ولا بالمجالات.
    const [availTab, setAvailTab] = useState<'area' | 'category'>('area');
    const [fitProfile] = useFit();
    const [profile, setProfile] = useProfile();
    useEffect(() => {
        if (onJobView) onJobView(!!openJob);
    }, [openJob, onJobView]);
    const suggestions = useMemo(
        () => (canSuggest(profile) ? rankJobsByProfile(profile, apps, { limit: 5 }) : []),
        [profile, apps],
    );

    const allJobs = useJobs();
    // الأرقام اللي جت مع أول ٢٠ وظيفة: بتفضل هي المعروضة لحد ما القايمة الكاملة
    // توصل، عشان الشاشة ما تتغيّرش أرقامها بعد الرسم. مع أي فلتر أو بحث بنحسب
    // من اللي عندنا، لأن الأرقام المخزّنة للقايمة الكاملة من غير فلتر.
    const boot = useMemo(() => {
        const meta = getBootMeta();
        return meta && allJobs.length < meta.total ? meta : null;
    }, [allJobs.length]);
    const noFilters = query.trim() === '' && area === ALL && category === ALL && edu === ALL && salaryOnly === ALL;
    const bootMeta = boot && noFilters ? boot : null;
    const numbered = useMemo(() => newestFirst(allJobs), [allJobs]);
    // الإعلانات المقفولة بتتشال من القوايم والعدادات كلها، وبيفضل بس اللي شغال.
    const openJobs = useMemo(() => numbered.filter((job) => job.status !== 'closed'), [numbered]);
    // المجالات: كل مجال في الشيت بيظهر لوحده، والأكثر وظايف الأول.
    const categories = useMemo(() => {
        const base = categoryList(allJobs).filter((name) => name !== ALL);
        const counts = new Map<string, number>();
        for (const job of allJobs) {
            if (job.status === 'closed') continue;
            counts.set(job.category, (counts.get(job.category) || 0) + 1);
        }
        base.sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0));
        return [ALL, ...base];
    }, [allJobs]);
    const total = bootMeta ? bootMeta.total : openJobs.length;

    // البحث بيدوّر في نص الإعلان كمان، والنص ده بيتجاب مع أول بحث.
    useEffect(() => {
        if (query.trim().length >= 2) void loadJobDetails();
    }, [query]);

    const terms = useMemo(() => foldArabic(query).split(' ').filter(Boolean), [query]);

    // شرط واحد لكل وظيفة، وبنستخدمه في الفلترة وفي عدّ الوظايف جنب كل اختيار،
    // عشان الأرقام تبقى صادقة مع باقي الفلاتر اللي مختارة.
    function matches(job: Job, skip?: 'area' | 'category' | 'edu' | 'salary') {
        if (job.status === 'closed') return false;
        if (skip !== 'area' && area !== ALL && !job.areas.includes(area as any)) return false;
        if (skip !== 'category' && category !== ALL && job.category !== category) return false;
        if (skip !== 'edu' && edu !== ALL && eduBucketOf(job) !== edu) return false;
        if (skip !== 'salary' && salaryOnly !== ALL && !job.salaryKnown) return false;
        if (terms.length === 0) return true;
        const hay = foldArabic([job.title, job.company, job.category, job.req, areaText(job), job.salary].join(' '));
        return terms.every((term) => hay.includes(term));
    }

    // عدد الوظايف اللي بترشح للمستخدم، عشان الفلتر يقول رقم حقيقي.
    const fitCount = useMemo(() => {
        if (!fitProfile.done) return 0;
        return numbered.filter((job) => job.status !== 'closed' && fitOf(job, fitProfile).matched).length;
    }, [numbered, fitProfile]);

    const visible = useMemo(() => {
        const list = openJobs.filter((job) => matches(job));
        if (fitOnly === ALL || !fitProfile.done) return list;
        return list
            .filter((job) => fitOf(job, fitProfile).matched)
            .sort((a, b) => fitOf(b, fitProfile).score - fitOf(a, fitProfile).score);
    }, [numbered, query, area, category, edu, salaryOnly, fitOnly, fitProfile]);

    const areaCounts = useMemo(() => {
        if (bootMeta) return { ...bootMeta.areas, [ALL]: bootMeta.total };
        const out: Record<string, number> = {};
        for (const option of [ALL, ...AREA_FILTERS]) out[option] = 0;
        for (const job of numbered) {
            if (job.status === 'closed') continue;
            if (!matches(job, 'area')) continue;
            out[ALL] += 1;
            for (const name of job.areas) if (name in out) out[name] += 1;
        }
        return out;
    }, [numbered, query, area, category, edu, salaryOnly]);

    // المناطق والمجالات اللي فيها وظايف شغالة: اللي عدده صفر مبيظهرش في الفلتر،
    // وأول ما تنزل وظيفة فيه بيرجع لوحده.
    const openAreas = useMemo(() => {
        const set = new Set<string>();
        for (const job of openJobs) for (const name of job.areas) set.add(name);
        return set;
    }, [openJobs]);
    const openFields = useMemo(() => {
        const set = new Set<string>();
        for (const job of openJobs) set.add(job.category);
        return set;
    }, [openJobs]);

    const categoryCounts = useMemo(() => {
        if (bootMeta) return { ...bootMeta.fields, [ALL]: bootMeta.total };
        const out: Record<string, number> = {};
        for (const option of categories) out[option] = 0;
        for (const job of numbered) {
            if (job.status === 'closed') continue;
            if (!matches(job, 'category')) continue;
            out[ALL] += 1;
            if (job.category in out) out[job.category] += 1;
        }
        return out;
    }, [numbered, categories, query, area, category, edu, salaryOnly]);

    const eduCounts = useMemo(() => {
        const out: Record<string, number> = {};
        for (const option of edus) out[option] = 0;
        for (const job of numbered) {
            if (job.status === 'closed') continue;
            if (!matches(job, 'edu')) continue;
            out[ALL] += 1;
            const bucket = eduBucketOf(job);
            if (bucket in out) out[bucket] += 1;
        }
        return out;
    }, [numbered, query, area, category, edu, salaryOnly]);

    // نتايج البحث على مستوى المجال: بتظهر كروت في صف أفقي فوق الفلتر،
    // عشان اللي بيدوّر بكلمة يشوف المجالات المطابقة على طول ويختار منها.
    const matchedFields = useMemo(() => {
        if (terms.length === 0) return [];
        return categories
            .filter((name) => name !== ALL)
            .map((name) => ({ name, count: categoryCounts[name] ?? 0 }))
            .filter((item) => item.count > 0 && (terms.every((term) => foldArabic(item.name).includes(term)) || item.count > 0));
    }, [categories, categoryCounts, terms]);

    const salaryCounts = useMemo(() => {
        const out: Record<string, number> = { [ALL]: 0, 'براتب مذكور فقط': 0 };
        for (const job of numbered) {
            if (job.status === 'closed') continue;
            if (!matches(job, 'salary')) continue;
            out[ALL] += 1;
            if (job.salaryKnown) out['براتب مذكور فقط'] += 1;
        }
        return out;
    }, [numbered, query, area, category, edu, salaryOnly]);

    const filtering = query.trim() !== '' || area !== ALL || category !== ALL || edu !== ALL || salaryOnly !== ALL;
    // عدد الفلاتر المختارة غير «كل الكلام» و«كل المجالات»: بيتكتب جنب زرار الشيت.
    const activeFilters = [area, category, edu, salaryOnly, fitOnly].filter((value) => value !== ALL).length;

    // بنعرض أول 20 وظيفة وباقي القايمة بزرار «شوف المزيد» — أسرع على الموبايل.
    const [shown, setShown] = useState(20);
    useEffect(() => {
        setShown(20);
    }, [query, area, category, edu, salaryOnly]);

    // رقم الهيدر لازم يطابق اللي معروض: لو فيه فلتر بنبلّغ بعدد النتايج،
    // ولو مفيش فلتر بنرجّع null فيعرض إجمالي الوظايف المتاحة.
    useEffect(() => {
        if (!onShownCount) return;
        onShownCount(filtering ? visible.length : null);
        return () => onShownCount(null);
    }, [filtering, visible.length, onShownCount]);

    // سطر «آخر تحديث» بيقول حقيقة من البيانات نفسها: أحدث وظيفة نزلت إمتى،
    // ولو بقالها أكتر من يوم بيقول إن مفيش جديد.
    const lastUpdateLine = useMemo(() => {
        if (bootMeta && bootMeta.lastUpdate) return bootMeta.lastUpdate;
        const newest = numbered.reduce((best, job) => (job.posted > best ? job.posted : best), '');
        if (!newest) return 'مفيش وظايف متاحة دلوقتي';
        const job = numbered.find((item) => item.posted === newest);
        const age = job ? postedAgeDays(job) : 0;
        const label = job ? job.postedLabel : newest;
        if (age <= 1) return `آخر وظيفة نزلت: ${label}`;
        return `آخر وظيفة نزلت: ${label} — مفيش جديد من ${age} يوم`;
    }, [numbered]);

    // الرئيسية: منطقة الشخص من «بياناتي»، ولو مفيش تبقى السويس.
    const myArea = profile.area && (AREA_LIST as readonly string[]).includes(profile.area) ? profile.area : 'السويس';
    const nearby = useMemo(
        () => numbered.filter((job) => job.status !== 'closed' && job.areas.includes(myArea as never)),
        [numbered, myArea],
    );
    const searching = query.trim() !== '' || category !== ALL;
    // ترتيب شرائح المجالات: اللي طلبه عمرو الأول، وبعده الباقي بالعدد.
    const homeChips = useMemo(() => {
        // المجالات مرتبة تنازليًا بعدد الوظايف، والأكثر شغل الأول.
        const names = categories.filter((name) => name !== ALL);
        const ordered = [...names].sort((a, b) => (categoryCounts[b] ?? 0) - (categoryCounts[a] ?? 0) || a.localeCompare(b));
        // الشرائح اللي عددها صفر بتختفي، وأول ما تنزل وظيفة في المجال بترجع لوحدها.
        // «الكل» بتفضل دايمًا، والشريحة المختارة بتفضل ظاهرة عشان الاختيار ما يضيعش.
        return [ALL, ...ordered]
            .map((name) => ({ name, count: categoryCounts[name] ?? 0 }))
            .filter((chip) => chip.name === ALL || chip.count > 0 || chip.name === category);
    }, [categories, categoryCounts, category]);

    function reset() {
        setQuery('');
        setArea(ALL);
        setCategory(ALL);
        setEdu(ALL);
        setSalaryOnly(ALL);
    }

    // تبويب «بيدوّروا على شغل»: نفس صفحة الوظايف بس بتعرض الناس اللي بتدوّر على شغل.
    if (!home && browse === 'seekers') {
        return (
            <>
                <Group label="إيه اللي بتدوّر عليه؟" heading>
                    <div className="browse-toggle">
                        <button type="button" className="browse-btn" onClick={() => setBrowse('jobs')}>وظايف</button>
                        <button type="button" className="browse-btn is-on" onClick={() => setBrowse('seekers')}>بيدوّروا على شغل</button>
                    </div>
                </Group>
                <Group label="بيدوّروا على شغل" heading>
                    <SeekersList live />
                </Group>
            </>
        );
    }

    // صفحة الوظيفة بعد كل الـhooks: أي return قبل hook بيخلّي ترتيب الـhooks
    // يتغيّر، والصفحة كانت بتقع فاضية لما حد يفتح وظيفة.
    if (openJob) {
        // صفحة الوظيفة ليها حد أخطاء لوحدها: لو وقعت، التطبيق كله ما يقعش معاها.
        return (
            <QuietBoundary
                fallback={<JobCrashCard job={allJobs.find((item) => item.id === openJob)} onBack={closeJobPage} />}
            >
                <BackBar onBack={closeJobPage} />
                <JobPage
                    jobId={openJob}
                    onBack={closeJobPage}
                    apps={apps}
                    onApplied={(id) => setApps({ ...apps, [id]: new Date().toISOString() })}
                />
            </QuietBoundary>
        );
    }

    return (
        <>
            

            {home ? (
                <>
                    <div className="home-search">
                        <TextField label="دوّر على وظيفة أو شركة أو مجال" value={query} onChange={setQuery} />
                    </div>

                    {query.trim() ? (
                        <Group label="نتيجة البحث" heading>
                            <p className="sj-count">
                                <span>بيظهر {visible.length} من {total} وظيفة</span>
                                <button type="button" className="sj-reset" onClick={reset}>امسح البحث</button>
                            </p>
                            {visible.length === 0 ? (
                                <p className="sj-empty-red">مفيش وظايف بالكلمة دي</p>
                            ) : (
                                <div className="sj-list">
                                    {visible.slice(0, 6).map((job) => (
                                        <JobCard key={job.id} job={job} onOpen={openJobPage} />
                                    ))}
                                </div>
                            )}
                            <button type="button" className="btn-outline-wide" onClick={() => go('/jobs')}>شوف كل النتايج</button>
                        </Group>
                    ) : null}

                    {fitProfile.done ? (
                        <Group label="مناسب ليك" heading>
                            <div className="fit-strip">
                                {rankJobsByFit(allJobs.filter((job) => job.status !== 'closed'), fitProfile)
                                    .filter((item) => item.fit.matched)
                                    .slice(0, 3)
                                    .map(({ job, fit: result }) => (
                                        <button key={job.id} type="button" className="fit-mini" onClick={() => openJobPage(job.id)}>
                                            <span className="fit-mini-title">{job.title}</span>
                                            <span className="fit-mini-company">{shortCompany(job.company)}</span>
                                            <span className="fit-mini-reason">{result.reason}</span>
                                        </button>
                                    ))}
                            </div>
                            <button type="button" className="btn-outline-wide" onClick={() => go('/fit')}>شوف الكل</button>
                        </Group>
                    ) : (
                        <button type="button" className="promo-card" onClick={() => go('/fit')}>
                            <span className="promo-title">سجّل بياناتك وهنرتّب لك الوظايف</span>
                            <span className="promo-sub">المؤهل والخبرة والمجال والمنطقة، مرة واحدة</span>
                        </button>
                    )}

                    <Group label="المجالات" heading>
                        <div className="chip-strip" role="group" aria-label="المجالات">
                            {homeChips
                                .filter((chip) => chip.name !== ALL && chip.count > 0)
                                .map((chip) => (
                                    <button
                                        key={chip.name}
                                        type="button"
                                        className="hchip"
                                        onClick={() => {
                                            setArea(ALL);
                                            setCategory(chip.name);
                                            go('/jobs');
                                        }}
                                    >
                                        <span>{chip.name}</span>
                                        <span className="hchip-count" dir="ltr">{chip.count}</span>
                                    </button>
                                ))}
                        </div>
                    </Group>

                    <Group label="المناطق" heading>
                        <div className="chip-strip" role="group" aria-label="المناطق">
                            {Object.entries(areaCounts)
                                .filter(([name, count]) => name !== ALL && count > 0)
                                .sort((a, b) => b[1] - a[1])
                                .map(([name, count]) => (
                                    <button
                                        key={name}
                                        type="button"
                                        className="hchip"
                                        onClick={() => {
                                            setCategory(ALL);
                                            setArea(name);
                                            go('/jobs');
                                        }}
                                    >
                                        <span>{name}</span>
                                        <span className="hchip-count" dir="ltr">{count}</span>
                                    </button>
                                ))}
                        </div>
                    </Group>

                    <Group label="آخر الوظايف" heading>
                        <div className="sj-list">
                            {openJobs.slice(0, 5).map((job) => (
                                <JobCard key={job.id} job={job} onOpen={openJobPage} />
                            ))}
                        </div>
                        <button type="button" className="btn-outline-wide" onClick={() => go('/jobs')}>شوف كل الوظايف</button>
                    </Group>

                    <Group label="بيدوّروا على شغل" heading>
                        <SeekersList limit={3} live empty="لسه محدش أظهر إعلانه. تقدر تكون أول واحد." />
                        <button type="button" className="btn-outline-wide" onClick={() => { setBrowse('seekers'); go('/jobs'); }}>شوف كل اللي بيدوّروا على شغل</button>
                    </Group>

                    <button type="button" className="promo-card" onClick={() => go('/seekers')}>
                        <span className="promo-title">اعرض نفسك على الشركات</span>
                        <span className="promo-sub">شغلني — بياناتك ومهنتك وخبرتك في كارت واحد</span>
                    </button>
                </>
            ) : (
            <Group label="الفلترة" heading>
                <div className="browse-toggle">
                    <button type="button" className="browse-btn is-on" onClick={() => setBrowse('jobs')}>وظايف</button>
                    <button type="button" className="browse-btn" onClick={() => setBrowse('seekers')}>بيدوّروا على شغل</button>
                </div>
                <div className="sj-filter">
                    <TextField label="ابحث بالمجال أو بالوظيفة" value={query} onChange={setQuery} />
                    {matchedFields.length > 0 ? (
                        <div className="sj-fieldrow" role="group" aria-label="مجالات مطابقة للبحث">
                            {matchedFields.map((item) => (
                                <button
                                    key={item.name}
                                    type="button"
                                    aria-pressed={category === item.name}
                                    className={category === item.name ? 'sj-fcard is-on' : 'sj-fcard'}
                                    onClick={() => setCategory(category === item.name ? ALL : item.name)}
                                >
                                    <span className="sj-fcard-name"><FieldIcon category={item.name} size={16} /> {item.name}</span>
                                    <span className="sj-fcard-count">{item.count} وظيفة</span>
                                </button>
                            ))}
                        </div>
                    ) : null}
                    {/* صف فلتر واحد: اللي مختاره باين، والباقي جوّه «كل الفلاتر». */}
                    <div className="sj-filterbar" role="group" aria-label="الفلاتر">
                        <button
                            type="button"
                            className={area !== ALL ? 'sj-pill is-on' : 'sj-pill'}
                            onClick={() => setSheet(true)}
                        >
                            {area === ALL ? 'كل المناطق' : area}
                        </button>
                        <button
                            type="button"
                            className={category !== ALL ? 'sj-pill is-on' : 'sj-pill'}
                            onClick={() => setSheet(true)}
                        >
                            {category === ALL ? 'كل المجالات' : category}
                        </button>
                        <button type="button" className="sj-pill sj-pill-all" onClick={() => setSheet(true)}>
                            كل الفلاتر{activeFilters > 0 ? ` (${activeFilters})` : ''}
                        </button>
                    </div>
                </div>
                <p className="sj-count">
                    <span>بيظهر {visible.length} من {total} وظيفة · الأحدث الأول</span>
                    {filtering ? (
                        <button type="button" className="sj-reset" onClick={reset}>امسح الفلتر</button>
                    ) : null}
                </p>
            </Group>
            )}

            {sheet && !home ? (
                <div className="sheet-back" role="dialog" aria-modal="true" aria-label="كل الفلاتر" onClick={() => setSheet(false)}>
                    <div className="filter-sheet" onClick={(event) => event.stopPropagation()}>
                        <div className="filter-sheet-head">
                            <span>كل الفلاتر</span>
                            <button type="button" className="filter-sheet-x" aria-label="اقفل" onClick={() => setSheet(false)}>×</button>
                        </div>
                        <div className="filter-sheet-body">
                            <FilterTable
                                label="المنطقة"
                                // المنطقة اللي مفيهاش ولا وظيفة مبيظهرش اختيارها.
                                options={[ALL, ...AREA_LIST.filter((name) => openAreas.has(name) || name === area), ...(openAreas.has(PLACE_UNKNOWN) ? [PLACE_UNKNOWN] : [])]}
                                value={area}
                                counts={areaCounts}
                                onChange={setArea}
                                tiles
                            />
                            <FilterTable
                                label="المجال"
                                // المجال اللي مفيهوش ولا وظيفة مبيظهرش، والمتشاربين اتوحدوا في مجال واحد.
                                options={categories.filter((name) => name === ALL || openFields.has(name) || name === category)}
                                value={category}
                                counts={categoryCounts}
                                onChange={setCategory}
                                withIcons
                                tiles
                            />
                            <FilterTable label="المؤهل" options={edus} value={edu} counts={eduCounts} onChange={setEdu} twoColumns />
                            <FilterTable
                                label="الترشيح"
                                options={[ALL, 'المناسب ليّا']}
                                value={fitOnly}
                                counts={{ [ALL]: total, 'المناسب ليّا': fitCount }}
                                onChange={setFitOnly}
                                twoColumns
                            />
                            <FilterTable
                                label="الراتب"
                                options={[ALL, 'براتب مذكور فقط']}
                                value={salaryOnly}
                                counts={salaryCounts}
                                onChange={setSalaryOnly}
                            />
                        </div>
                        <div className="filter-sheet-foot">
                            <button type="button" className="sj-reset" onClick={reset}>امسح الكل</button>
                            <button type="button" className="filter-sheet-ok" onClick={() => setSheet(false)}>
                                وريني {visible.length} وظيفة
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {home ? null : (
            <Group label="الوظائف" heading>
                {visible.length === 0 ? (
                    <>
                        <p className="sj-empty-red">مفيش وظايف متاحة في المجال ده دلوقتي</p>
                        <Callout title="مفيش وظيفة بالمواصفات دي" tone="note">
                            جرّب تختار «الكل» في المنطقة أو المجال أو المؤهل، أو تمسح كلمة البحث.
                        </Callout>
                    </>
                ) : (
                    <>
                        <div className="sj-list">
                            {visible.slice(0, shown).map((job) => (
                                <JobCard key={job.id} job={job} appliedOn={apps[job.id]} onOpen={openJobPage} />
                            ))}
                        </div>
                        {visible.length > shown ? (
                            <div className="sj-actions">
                                <FileButton variant="secondary" compact onClick={() => setShown((n) => n + 20)}>
                                    شوف {Math.min(20, visible.length - shown)} وظايف كمان
                                </FileButton>
                            </div>
                        ) : null}
                    </>
                )}
            </Group>
            )}


            <Group label="قبل ما تقدم">
                <Callout title="إزاي اتأكدنا" tone="note">
                    كل إعلان هنا جاي من إعلانه الأصلي وفيه طريقة تقديم (رقم، واتساب، أو إيميل). الإعلانات اللي ميعادها عدّى أو اللي مالهاش طريقة تقديم بتتشال من القايمة، واللي بقالها أكتر من شهر بنراجعها قبل ما تفضل. ولو إعلان اتقفل، زر التقديم بيوديك على المصدر الأصلي.
                </Callout>
                <Callout title="الراتب" tone="warning">
                    «غير مذكور» معناها إن الإعلان نفسه مفيهوش رقم. اسأل عن الراتب في المقابلة قبل أي التزام.
                </Callout>
            </Group>

            <p className="sj-last-update">{lastUpdateLine}</p>
        </>
    );
}

// الشريط السفلي: خمس عناصر بس، والباقي جوّه «القائمة».
const BOTTOM = [
    { path: '/', label: 'الرئيسية', icon: 'home' },
    { path: '/jobs', label: 'الوظايف', icon: 'jobs' },
    { path: '/fit', label: 'مناسب ليك', icon: 'docs' },
    { path: '/seekers', label: 'شغلني', icon: 'person' },
];

const TABS = [
    { path: '/register', label: 'بياناتي' },
    { path: '/cv', label: 'سيرتي' },
    { path: '/', label: 'الوظايف' },
    { path: '/seekers', label: 'شغلني' },
    { path: '/employer', label: 'للشركات' },
    { path: '/follow', label: 'متابعة' },
    { path: '/complaint', label: 'شكوى' },
    { path: '/contact', label: 'تواصل معنا' },
    { path: '/privacy', label: 'سياسة الخصوصية' },
    { path: '/install', label: 'ثبّت التطبيق' },
    { path: '/faq', label: 'أسئلة شائعة' },
    { path: '/notif-settings', label: 'إعدادات الإشعارات' },
    { path: '/app-stats', label: 'أرقام التطبيق' },
    { path: '/fit', label: 'مناسب ليك' },
    // صفحة الوظايف الكاملة: كانت بتتنقل بـgo('/jobs') من غير ما تكون في التابات،
    // فكانت بترجع للرئيسية. ضفناها عشان «شوف كل الوظايف» وشارات المجالات تشتغل.
    { path: '/jobs', label: 'الوظايف' },
];

function tabFromPath(path: string) {
    const found = TABS.find((item) => item.path === path);
    return found ? found.path : '/';
}


// شريط ثابت فوق في كل الشاشات: زرار «تحديث» ووقت آخر تحديث حقيقي.
// بيفضل ظاهر وانت بتنزل في الصفحة (sticky)، ورفيع على الموبايل.
function UpdateBar({ label, busy, failed, onRefresh }: { label: string; busy: boolean; failed: boolean; onRefresh: () => void }) {
    return (
        <div className={failed ? 'update-bar is-failed' : 'update-bar'} role="region" aria-label="تحديث البيانات">
            <button type="button" className="update-btn" onClick={onRefresh} disabled={busy}>
                {busy ? 'بنحدّث…' : 'تحديث'}
            </button>
            <span className="update-when">{label}</span>
        </div>
    );
}

// لوحة صغيرة في آخر كل صفحة: لوجو AMROX وكلمة «من صنع أمروكس».
// بيضا بحد رمادي فاتح واستدارة 12px، صغيرة ومش بارزة.
function MadeBy() {
    return (
        <div className="made-by" aria-label="من صنع أمروكس">
            <span className="made-mark" aria-hidden="true">
                <span className="made-word">AMROX</span>
                <span className="made-ai">AI</span>
            </span>
            <span className="made-text">من صنع أمروكس</span>
        </div>
    );
}

// صفحة الناشر (#/seeker/<code>): بتتقرا من الهاش على مستوى التطبيق كله، عشان
// اللينك يفتح من أي تبويب ومن أي حد، مش بس من صفحة الوظايف.
function seekerCodeFromHash() {
    const match = String(window.location.hash || '').match(/^#\/seeker\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : null;
}

export function App() {
    const allJobs = useJobs();
    // لحد ما القايمة الكاملة توصل، العدّاد بيعرض «…» بدل رقم ناقص. لو معانا
    // أرقام أول شاشة من الـHTML، بنعرض إجماليها بدل «…» من أول لحظة.
    const [fullReady, setFullReady] = useState(false);
    const bootMeta = getBootMeta();
    const liveTotal = fullReady
        ? bootMeta && allJobs.length < bootMeta.total
            ? bootMeta.total
            : allJobs.filter((job) => job.status !== 'closed').length
        : 0;
    // عدد بعد الفلتر (لو المستخدم مفلتر)، وإلا إجمالي المتاح.
    const [shownCount, setShownCount] = useState<number | null>(null);
    const [notifs, setNotifs] = useNotifs();
    const [notifPrefs] = useNotifPrefs();
    const [profileForNotifs] = useProfile();

    // إشعار وظيفة جديدة: بيتولد لما ملف الوظايف يظهر فيه رقم جديد مش موجود قبل كده.
    useEffect(() => {
        if (allJobs.length === 0) return;
        seedJobNotifs(allJobs, profileForNotifs.area || '', notifPrefs, (items) => {
            setNotifs([...items, ...notifs].slice(0, 40));
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [allJobs.length, notifPrefs.newJobs, notifPrefs.areaJobs]);
    // التحديث بيسحب آخر قايمة الوظايف من غير ما يقفل التطبيق، وبيقول آخر مرة اتحدّثت امتى.
    const [menuOpen, setMenuOpen] = useState(false);
    const [seekerCode, setSeekerCode] = useState<string | null>(() => seekerCodeFromHash());
    useEffect(() => {
        function onHash() {
            setSeekerCode(seekerCodeFromHash());
        }
        window.addEventListener('hashchange', onHash);
        window.addEventListener('popstate', onHash);
        return () => {
            window.removeEventListener('hashchange', onHash);
            window.removeEventListener('popstate', onHash);
        };
    }, []);
    function closeSeekerPage() {
        setSeekerCode(null);
        try {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        } catch {
            /* ignore */
        }
        go('/seekers');
    }
    const [notifOpen, setNotifOpen] = useState(false);
    const [info, setInfo] = useState<{ title: string; body: string } | null>(null);
    const [dark, setDark] = useLocalState<boolean>('rezq.dark.v1', false);
    React.useEffect(() => {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }, [dark]);
    const lastLoadedRef = useRef<Date | null>(null);
    const [sheetReady, setSheetReady] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    // آخر تحديث ناجح: من الذاكرة لو فيه، وإلا وقت تحميل البيانات من الشيت.
    const [refreshedAt, setRefreshedAt] = useState<Date | null>(() => {
        // البيانات جوه الصفحة نفسها معناها إن القايمة محمّلة، لكن «آخر تحديث»
        // لازم يقول وقتها الحقيقي (savedAt من ملف الوظايف) مش وقت فتح الصفحة،
        // عشان ما نقولش للمستخدم إن البيانات طالعة دلوقتي وهي بقالها ساعات.
        if (inlineSeeded) {
            const stamp = getBootMeta()?.savedAt;
            const at = stamp ? new Date(stamp) : null;
            if (at && !Number.isNaN(at.getTime())) return at;
            return new Date();
        }
        const fromData = getLastLoadedAt();
        try {
            const raw = window.localStorage.getItem('rezq.lastrefresh.v1');
            const saved = raw ? Number(raw) : 0;
            if (saved > 0) {
                const savedDate = new Date(saved);
                if (!fromData || savedDate > fromData) return savedDate;
            }
        } catch {
            /* التخزين مقفول */
        }
        return fromData;
    });
    // الشارة: عدد الوظايف اللي ظهرت بعد آخر مرة فتحت الإشعارات. بتتصفّر لما يفتح.
    // أول تحميل كامل في الزيارة بيسجّل «الأساس» من غير شارة، وبعده أي وظيفة
    // جديدة بتتعدّ. كده مفيش رقم ثابت، ومفيش 138 وظيفة «جديدة» لأول مرة.
    const [unread, setUnread] = useState(0);
    useEffect(() => {
        // بنستنى القايمة الكاملة توصل، عشان ما نعدّش الوظايف اللي في بلوك أول
        // شاشة (٢٠) ولا الـ٢٠٨ كلهم «جديدين» أول ما الصفحة تفتح. أول قراية
        // كاملة هي اللي بتسجّل الأساس، وبعدها بس أي وظيفة جديدة بتتعدّ.
        if (!fullReady) return;
        const openCount = allJobs.filter((job) => job.status !== 'closed').length;
        const expected = getBootMeta()?.total || 0;
        if (expected > 0 && openCount < expected) return;
        setUnread(newJobsCount(allJobs));
    }, [allJobs.length, fullReady]);

    // تحديث الكلام النسبي («من 5 دقايق») من غير ما نعمل ريلود.
    const [, setClockTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setClockTick((value) => value + 1), 30000);
        return () => clearInterval(timer);
    }, []);

    async function refreshNow() {
        setRefreshing(true);
        // زرار «تحديث» بيجيب الداتا، وبيشوف كمان لو فيه نسخة جديدة من التطبيق نفسه.
        void checkBuild().then((next) => { if (next) setStaleBuild(next); });
        try {
            // القايمة بتتقري من ملف jobs.json اللي على نفس الموقع، ومفيش أي نداء
            // لخدمة التسجيل هنا. يعني لو الخدمة واقعة القايمة بتفضل شغالة عادي.
            const [fileCount, rows] = await Promise.all([loadApprovedJobs(), fetchStaticJobs()]);
            const fileJobs = rows ? replaceSheetJobs(rows) : 0;
            if (fileJobs > 0 || fileCount > 0) {
                const now = lastStaticSavedAt() || new Date();
                setRefreshedAt(now);
                setSheetReady(true);
                lastLoadedRef.current = now;
                try {
                    window.localStorage.setItem('rezq.lastrefresh.v1', String(now.getTime()));
                } catch {
                    /* ignore */
                }
            }
        } finally {
            setRefreshing(false);
        }
    }

    // تحديث تلقائي في الخلفية من غير زرار ومن غير ما يزعج: بيقرا الشيت، بيحدّث
    // وقت آخر تحديث الحقيقي، ولو فيه وظايف جديدة بيعرض شريط صغير بدل ما يقلب
    // القايمة. أي فشل بيبان في المؤشر بدل ما يفضل وقت قديم كأنه تمام.
    async function backgroundRefresh() {
        void checkBuild().then((next) => { if (next) setStaleBuild(next); });
        try {
            const [, rows] = await Promise.all([loadApprovedJobs(), fetchStaticJobs()]);
            if (!rows || rows.length === 0) return;
            const fresh = previewSheetJobs(rows);
            const now = lastStaticSavedAt() || new Date();
            lastLoadedRef.current = now;
            setRefreshedAt(now);
            try {
                window.localStorage.setItem('rezq.lastrefresh.v1', String(now.getTime()));
            } catch {
                /* ignore */
            }
            if (fresh > 0) {
                setPendingJobs(rows);
                setPendingCount(fresh);
            }
        } catch {
            /* الملف مش موجود دلوقتي: بنسيب اللي عندنا زي ما هو */
        }
    }

    // أول ما الصفحة تفتح بنقرا الشيت أوتوماتيك من غير ما حد يدوس «تحديث»،
    // عشان اللي يفتح جديد يشوف الوظايف الحقيقية على طول. الزرار باقي للتحديث اليدوي.
    // عدّاد الزيارات: بيتجهّز مرة واحدة بعد أول رسم، وبيسلّم صف واحد في آخر الجلسة.
    useEffect(() => {
        const timer = window.setTimeout(() => trackVisit(), 2500);
        return () => window.clearTimeout(timer);
    }, []);

    const autoLoaded = useRef(false);
    useEffect(() => {
        if (autoLoaded.current) return;
        autoLoaded.current = true;
        // القايمة من الملف بس — مفيش نسخة محفوظة من الشيت بتتحمّل قبلها،
        // عشان العدد ما يفضلش واقف على رقم قديم على جهاز حد.
        // الملف الثابت بيتنزّل مضغوط وبسرعة، وبعد ما يظهر بنقرا الشيت في الخلفية.
        // أول حاجة: ملف صغير بأول ٤٠ وظيفة عشان الكروت تظهر بسرعة. بعد ما تظهر،
        // بنجيب القايمة الكاملة في الخلفية (أو على طول لو الملف الصغير مش موجود).
        // البيانات جوه الـHTML: بنعرض على طول، وبنجيب التحديث في الخلفية.
        if (inlineSeeded) {
            // البيانات جوه الصفحة نفسها: بنعرضها زي ما هي، والتحديث بيحصل في
            // الخلفية من غير شريط «بيحدّث» عشان الشاشة ما تنزلش تحت المستخدم.
            setSheetReady(true);
            setFullReady(true);
            // وقت التحديث الحقيقي هو وقت ملف الوظايف (savedAt) اللي البيانات
            // اتولدت منه، مش وقت فتح الصفحة.
            const stamp = getBootMeta()?.savedAt;
            const stampDate = stamp ? new Date(stamp) : null;
            setRefreshedAt(stampDate && !Number.isNaN(stampDate.getTime()) ? stampDate : new Date());
            window.setTimeout(async () => {
                const rows = await fetchStaticJobs();
                if (rows && rows.length > 0) replaceSheetJobs(rows);
                void loadApprovedJobs();
            }, 1500);
        } else void loadFirstJobs().then((firstCount) => {
            if (firstCount > 0) {
                setSheetReady(true);
                window.setTimeout(() => void loadEverything(), 900);
            } else {
                void loadEverything();
            }
        });
        function loadEverything() {
        void fetchStaticJobs().then((rows) => {
            if (rows && rows.length > 0) {
                replaceSheetJobs(rows);
                setSheetReady(true);
                setFullReady(true);
            } else {
                // محاولة تانية بعد شوية: أول فتح بعد نشر جديد ساعات بياخد وقت
                // لحد ما الملف الثابت يبقى متاح.
                window.setTimeout(() => {
                    void fetchStaticJobs().then((again) => {
                        if (again && again.length > 0) {
                            replaceSheetJobs(again);
                            setSheetReady(true);
                            setFullReady(true);
                        }
                    });
                }, 2500);
            }
            void refreshNow();
        });
        }
        // وبنجدد كل ٣ دقايق لوحده طول ما التطبيق مفتوح وقدام المستخدم. المستخدم
        // مش مسؤول عن التحديث، التطبيق هو اللي بيجيب الجديد.
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') void backgroundRefresh();
        }, 3 * 60 * 1000);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // لو التطبيق كان مفتوح في الخلفية ورجع للشاشة، بنقرا الشيت تاني لو آخر قراءة
    // بقالها أكتر من ١٠ دقايق. من غير كده اللي بيرجع للتطبيق بيفضل على بيانات قديمة.
    useEffect(() => {
        let lastKick = 0;
        // أي رجوع للتطبيق أو رجوع للشبكة بيجيب الداتا فورًا، مش بعد وقت.
        function kick() {
            if (document.visibilityState !== 'visible') return;
            const now = Date.now();
            if (now - lastKick < 8000) return;
            lastKick = now;
            void backgroundRefresh();
        }
        document.addEventListener('visibilitychange', kick);
        window.addEventListener('online', kick);
        window.addEventListener('focus', kick);
        return () => {
            document.removeEventListener('visibilitychange', kick);
            window.removeEventListener('online', kick);
            window.removeEventListener('focus', kick);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // النص: فشل = أحمر، وأول فتح = تاريخ آخر تحديث حقيقي من البيانات، وبعد كده نسبي.
    function refreshLabel(): string {
        if (!refreshedAt) return 'آخر تحديث: لسه';
        const mins = Math.floor((Date.now() - refreshedAt.getTime()) / 60000);
        if (mins < 1) return 'آخر تحديث: الآن';
        if (mins < 60) return `آخر تحديث ${String(refreshedAt.getHours()).padStart(2, '0')}:${String(refreshedAt.getMinutes()).padStart(2, '0')}`;
        if (mins < 60 * 24) return `آخر تحديث من ${Math.floor(mins / 60)} ساعة`;
        return `آخر تحديث من ${Math.floor(mins / (60 * 24))} يوم`;
    }
    const refreshedLabel = refreshLabel();
    // شريط «تحديث» مش بيظهر طول الوقت: التطبيق بيحدّث نفسه. بيبان بس لو آخر
    // تحديث بقى قديم (١٠ دقايق) أو فشل، ووقتها بيبقى زر صغير هادي.
    const minutesSinceRefresh = refreshedAt ? Math.floor((Date.now() - refreshedAt.getTime()) / 60000) : 999;
    const showUpdateBar = minutesSinceRefresh >= 10;
    const browser = useMemo(() => inAppBrowser(), []);
    const link = useMemo(() => appLink(), []);
    // كارت QR للتطبيق (من القائمة) — للمشاركة على الشاشة أو الطباعة.
    const [qrOpen, setQrOpen] = useState(false);
    // نسخة جديدة على السيرفر: بنقارن بصمة النسخة المحمّلة باللي في build.json،
    // ولو فيه فرق بنطلّع شريط صغير بدل ما المستخدم يفضل على كود قديم من غير ما يحس.
    const [staleBuild, setStaleBuild] = useState<string | null>(null);
    // وظايف جديدة وصلت في الخلفية: بنعرض شريط صغير بدل ما نعيد بناء القايمة
    // فجأة تحت إيد المستخدم ونضيّع مكانه في الصفحة.
    const [pendingJobs, setPendingJobs] = useState<any[] | null>(null);
    const [pendingCount, setPendingCount] = useState(0);
    useEffect(() => {
        let alive = true;
        void checkBuild().then((next) => { if (alive && next) setStaleBuild(next); });
        return () => { alive = false; };
    }, []);
    // التنقل جوه التطبيق بالحالة مش بالرابط: الصفحة المستضافة بترجع صفحة خطأ
    // لو اتفتح لينك فرعي زي /register، فبنخلي التبديل يحصل جوه الصفحة نفسها.
    const [tab, setTab] = useState(() => {
        const loc = typeof window !== 'undefined' && window.location ? window.location : null;
        if (!loc) return '/';
        // اللي سجل خلاص بيفتح على الوظايف على طول، مش على استمارة التسجيل.
        try {
            const raw = window.localStorage.getItem('rezq.profile.v2');
            const saved = raw ? JSON.parse(raw) : null;
            const code = window.localStorage.getItem('rezq.code.v1');
            if (saved && code && String(saved.name || '').trim().split(/\s+/).length >= 4 && String(saved.phone || '').replace(/[^0-9]/g, '').length >= 10) {
                const wantsRegister = loc.pathname.endsWith('/register') || String(loc.hash || '').includes('register');
                if (!wantsRegister) return '/';
            }
        } catch {
            // لو القراءة فشلت بنكمل عادي.
        }
        const exact = (path: string) => TABS.find((item) => item.path === path)?.path;
        const fromPath = exact(loc.pathname);
        if (fromPath) return fromPath;
        const fromHash = exact(String(loc.hash || '').replace(/^#/, ''));
        if (fromHash) return fromHash;
        // التطبيق بيفتح على الوظايف، عشان اللي يفتحه من الشاشة الرئيسية يشوف
        // الشغل على طول.
        return '/';
    });
    // القايمة هي أول حاجة بتفتح. مفيش بوابة تسجيل ولا تحويل لصفحة «مناسب ليك»:
    // الزاير بيشوف الوظايف على طول، والتسجيل خطوة اختيارية بعدين.

    // هل المستخدم جوه صفحة وظيفة؟ الهيدر الكبير بيختفي وقتها وشريط التحديث يبقى واحد.
    const [jobView, setJobView] = useState(false);

    useEffect(() => {
        function onClick(event: MouseEvent) {
            const target = event.target as HTMLElement | null;
            const anchor = target && typeof target.closest === 'function' ? target.closest('a') : null;
            if (!anchor) return;
            const href = anchor.getAttribute('href') || '';
            if (!href) return;
            let url: URL;
            try {
                url = new URL(href, window.location.href);
            } catch {
                return;
            }
            if (url.origin !== window.location.origin) return;
            const path = tabFromPath(url.pathname);
            if (path === '/' && url.pathname !== '/') return;
            event.preventDefault();
            event.stopPropagation();
            setTab(path);
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
        function onNavigate(event: Event) {
            const path = (event as CustomEvent<string>).detail;
            if (!path) return;
            setTab(tabFromPath(path));
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
        document.addEventListener('click', onClick, true);
        window.addEventListener(NAV_EVENT, onNavigate);
        return () => {
            document.removeEventListener('click', onClick, true);
            window.removeEventListener(NAV_EVENT, onNavigate);
        };
    }, []);

    // صفحة الناشر: ليها لينك لوحدها (#/seeker/<code>) وبتفتح عند أي حد.
    if (seekerCode) {
        return (
            <FileCard lang="ar" dir="rtl">
                <ErrorBoundary title="صفحة الناشر دي حصلت فيها مشكلة" fallback={<BackBar onBack={closeSeekerPage} />}>
                    <LazySeekerPage code={seekerCode} onBack={closeSeekerPage} />
                </ErrorBoundary>
                <MadeBy />
            </FileCard>
        );
    }

    return (
        <FileCard lang="ar" dir="rtl">
            {showUpdateBar ? (
                <UpdateBar label={refreshedLabel} busy={refreshing} failed={false} onRefresh={refreshNow} />
            ) : null}
            {/* شاشة التعريف بتتفتح من القائمة، مش أول ما التطبيق يفتح: القايمة أول حاجة. */}
            {jobView ? null : (
            <header className="home-head">
                <button type="button" className="menu-btn" aria-label="القائمة" onClick={() => setMenuOpen(true)}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
                </button>
                <div className="home-head-mid">
                    <h1 className="home-title">رزق السوايسة</h1>
                    {/* قبل ما البيانات توصل مبنكتبش «0 وظيفة»: بنحط «…» لحد ما العدد يبقى حقيقي. */}
                    <p className="home-sub">{liveTotal > 0 ? `${shownCount === null ? liveTotal : shownCount} وظيفة · ${refreshedLabel}` : `… · ${refreshedLabel}`}</p>
                </div>
                <InstallButton label="ثبّت" variant="secondary" />
                <NotifBell unread={unread} onClick={() => { setNotifs(readNotifs()); markJobsSeen(allJobs); setUnread(0); setNotifOpen(true); }} />
            </header>
            )}
            {browser ? (
                <Callout title={`إنت فاتح التطبيق من متصفح ${browser}`} tone="warning">
                    المتصفح ده بيمسح بياناتك لما تقفل التطبيق، فتسجيلك مش هيفضل محفوظ. انسخ اللينك وافتحه في كروم أو سفاري، وبعدها ثبّت التطبيق على الشاشة الرئيسية.
                    <br />
                    <CopyButton text={link} label="انسخ لينك التطبيق" />
                </Callout>
            ) : null}

            {qrOpen ? <QrCard link={link} onClose={() => setQrOpen(false)} /> : null}
            {tab !== '/' && tab !== '/jobs' ? <BackBar /> : null}
            <Suspense fallback={<p className="sj-loading">بنحمّل…</p>}>
            {tab === '/register' ? <LazyRegister /> : tab === '/cv' ? <LazyMyCv /> : tab === '/follow' ? <LazyFollow /> : tab === '/seekers' ? <LazySeekers /> : tab === '/fit' ? <LazyFit jobs={allJobs} onOpen={(id) => { window.location.hash = '#/job/' + encodeURIComponent(id); go('/jobs'); }} /> : tab === '/employer' ? <LazyEmployer /> : tab === '/contact' ? <LazyContact /> : tab === '/privacy' ? <LazyPrivacy /> : tab === '/install' ? <LazyInstall /> : tab === '/faq' ? <LazyFaq /> : tab === '/notif-settings' ? <NotifSettings /> : tab === '/complaint' ? <LazyComplaint /> : tab === '/app-stats' ? <LazyAppStats /> : <JobsPage home={tab === '/'} onJobView={setJobView} onShownCount={setShownCount} />}
            </Suspense>
            <Rating />

            <Menu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                onInfo={(title, body) => { setMenuOpen(false); setInfo({ title, body }); }}
                onNotifs={() => { setMenuOpen(false); setNotifs(readNotifs()); setNotifOpen(true); }}
                onQr={() => setQrOpen(true)}
            />
            {notifOpen ? (
                <NotifSheet
                    items={notifs}
                    onClose={() => setNotifOpen(false)}
                    onRead={() => setNotifs(notifs.map((item) => ({ ...item, read: true })))}
                />
            ) : null}
            {info ? (
                <div className="menu-overlay" role="dialog" aria-modal="true" aria-label={info.title} onClick={() => setInfo(null)}>
                    <div className="menu-sheet" onClick={(event) => event.stopPropagation()}>
                        <div className="menu-grab" aria-hidden="true" />
                        <h2 className="on-title" style={{ marginTop: 6 }}>{info.title}</h2>
                        <p className="on-lead">{info.body}</p>
                        <button type="button" className="menu-close" onClick={() => setInfo(null)}>تمام</button>
                    </div>
                </div>
            ) : null}
            <MadeBy />
            {pendingCount > 0 && pendingJobs ? (
                <div className="new-build-bar is-jobs" role="status">
                    <span className="new-build-text">فيه {pendingCount} وظيفة جديدة</span>
                    <button
                        type="button"
                        className="new-build-btn"
                        onClick={() => {
                            replaceSheetJobs(pendingJobs);
                            setPendingJobs(null);
                            setPendingCount(0);
                        }}
                    >
                        اعرضها
                    </button>
                </div>
            ) : null}
            {staleBuild ? (
                <div className="new-build-bar" role="status">
                    <span className="new-build-text">فيه نسخة جديدة من التطبيق</span>
                    <button type="button" className="new-build-btn" onClick={reloadNow}>اضغط للتحديث</button>
                </div>
            ) : null}
            <nav className="bottom-nav" aria-label="الشريط السفلي">
                {BOTTOM.map((item) => (
                    <button
                        key={item.path}
                        type="button"
                        className={`${tab === item.path ? 'bn is-on' : 'bn'}${item.center ? ' center' : ''}`}
                        onClick={() => { setTab(item.path); window.scrollTo({ top: 0, behavior: 'auto' }); }}
                    >
                        <span className="bn-icon" aria-hidden="true">
                            {item.icon === 'home' ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5 12 4l8 6.5V20H4z" /></svg>
                            ) : item.icon === 'jobs' ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7.4" width="18" height="12.4" rx="2" /><path d="M9 7.4V5.8A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.8v1.6" /></svg>
                            ) : item.icon === 'person' ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6" /></svg>
                            ) : (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3.6" width="14" height="16.8" rx="2" /><path d="M8.6 9h6.8M8.6 13h6.8M8.6 17h4" /></svg>
                            )}
                        </span>
                        <span className="bn-label">{item.label}</span>
                    </button>
                ))}

            </nav>
        </FileCard>
    );
}
