import React, { useEffect, useMemo, useState } from 'react';
import {
    ButtonLink,
    Callout,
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
import { AREA_LIST, CHECKED, CHECKED_ISO, areaText, checkedOf, getLastLoadedAt, loadApprovedJobs, useJobs, Job } from './jobs';
import { verificationRef, postToInbox } from './send';
import { Cv } from './Cv';
import { JobPage } from './JobPage';
import { Register } from './Register';
import { Follow } from './Follow';
import { Complaint } from './Complaint';
import { Rating } from './Rating';
import { Seekers } from './Seekers';
import { Employer } from './Employer';
import { canSuggest, foldArabic, rankJobs, useApplications, useProfile, verificationAgeDays } from './store';
import { NAV_EVENT, go } from './nav';
import { appLink, inAppBrowser } from './webview';
import { FieldIcon } from './icons';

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

// المجالات الجديدة بتظهر في الفلتر من الأول، حتى قبل ما تنزل وظايف فيها.
const EXTRA_FIELDS = [
    'قيادة وتوصيل',
    'حرف وصناعة',
    'خياطة وغزل',
    'مقاولات',
    'تعليم',
    'صحة',
    'موارد بشرية',
    'برمجة وشبكات',
];
function categoryList(list: Job[]) {
    return [ALL, ...Array.from(new Set([...list.map((job) => job.category), ...EXTRA_FIELDS]))];
}
const edus = [ALL, 'مؤهل عالي', 'مؤهل متوسط', 'غير محدد'];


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

function JobCard({ job, appliedOn, onOpen, reasons }: { job: Job; appliedOn?: string; onOpen: (id: string) => void; reasons?: string[] }) {
    const [asked, setAsked] = useState(false);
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
                'لينك الإعلان': job.sourceUrl,
                'آخر تحقق': CHECKED_ISO,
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
                    <p className="sj-company">{job.company}</p>
                </div>
            </div>
            <div className="sj-tags">
                <span className="sj-tag sj-place">{areaText(job)}</span>
                <span className="sj-tag">{job.category}</span>
                {job.openings && job.openings > 1 ? <span className="sj-tag">العدد المطلوب {job.openings}</span> : null}
                <span className={appliedOn ? 'sj-status is-done' : job.status === 'closed' ? 'sj-status is-closed' : 'sj-status is-open'}>
                    <span className="sj-dot" aria-hidden="true" />
                    {appliedOn ? 'تم التسجيل' : job.status === 'closed' ? 'غير متاحة' : 'متاحة للتقديم'}
                </span>
                {age > 14 ? <span className="sj-tag sj-stale">محتاجة تحقق (آخر تحقق من {age} يوم)</span> : null}
            </div>
            {reasons && reasons.length > 0 ? (
                <div className="sj-tags">
                    {reasons.map((reason) => <span key={reason} className="sj-tag sj-why">{reason}</span>)}
                </div>
            ) : null}
            <div className="sj-facts">
                <div className="sj-fact">
                    <span className="sj-k">الراتب</span>
                    <span className={job.salaryKnown ? 'sj-v sj-salary' : 'sj-v'}>{job.salary}</span>
                </div>
                <div className="sj-fact">
                    <span className="sj-k">آخر تحقق</span>
                    <span className="sj-v">{checkedOf(job).label}</span>
                </div>
            </div>
            <div className="sj-actions">
                {job.status === 'closed' ? (
                    <FileButton variant="secondary" compact onClick={() => onOpen(job.id)}>شوف التفاصيل</FileButton>
                ) : (
                    <FileButton variant="primary" compact onClick={() => onOpen(job.id)}>قدّم من التطبيق</FileButton>
                )}
                <ButtonLink href={job.sourceUrl} variant="ghost" compact>{job.cta}</ButtonLink>
            </div>
        </article>
    );
}

function JobsPage() {
    const [openJob, setOpenJob] = useState<string | null>(null);
    const [apps, setApps] = useApplications();
    const [query, setQuery] = useState('');
    const [area, setArea] = useState(ALL);
    const [category, setCategory] = useState(ALL);
    const [edu, setEdu] = useState(ALL);
    const [salaryOnly, setSalaryOnly] = useState(ALL);
    const [profile] = useProfile();
    const suggestions = useMemo(
        () => (canSuggest(profile) ? rankJobs(profile, apps, { limit: 5 }) : []),
        [profile, apps],
    );

    const allJobs = useJobs();
    const numbered = useMemo(() => newestFirst(allJobs), [allJobs]);
    const categories = useMemo(() => categoryList(allJobs), [allJobs]);
    const total = numbered.length;

    const terms = useMemo(() => foldArabic(query).split(' ').filter(Boolean), [query]);

    // شرط واحد لكل وظيفة، وبنستخدمه في الفلترة وفي عدّ الوظايف جنب كل اختيار،
    // عشان الأرقام تبقى صادقة مع باقي الفلاتر اللي مختارة.
    function matches(job: Job, skip?: 'area' | 'category' | 'edu' | 'salary') {
        if (skip !== 'area' && area !== ALL && !job.areas.includes(area as any)) return false;
        if (skip !== 'category' && category !== ALL && job.category !== category) return false;
        if (skip !== 'edu' && edu !== ALL && job.edu !== edu) return false;
        if (skip !== 'salary' && salaryOnly !== ALL && !job.salaryKnown) return false;
        if (terms.length === 0) return true;
        const hay = foldArabic([job.title, job.company, job.category, job.req, areaText(job), job.salary].join(' '));
        return terms.every((term) => hay.includes(term));
    }

    const visible = useMemo(
        () => numbered.filter((job) => matches(job)),
        [numbered, query, area, category, edu, salaryOnly],
    );

    const areaCounts = useMemo(() => {
        const out: Record<string, number> = {};
        for (const option of [ALL, ...AREA_LIST]) out[option] = 0;
        for (const job of numbered) {
            if (job.status === 'closed') continue;
            if (!matches(job, 'area')) continue;
            out[ALL] += 1;
            for (const name of job.areas) if (name in out) out[name] += 1;
        }
        return out;
    }, [numbered, query, area, category, edu, salaryOnly]);

    const categoryCounts = useMemo(() => {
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
            if (job.edu in out) out[job.edu] += 1;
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

    if (openJob) {
        return (
            <JobPage
                jobId={openJob}
                onBack={() => setOpenJob(null)}
                apps={apps}
                onApplied={(id) => setApps({ ...apps, [id]: new Date().toISOString() })}
            />
        );
    }

    function reset() {
        setQuery('');
        setArea(ALL);
        setCategory(ALL);
        setEdu(ALL);
        setSalaryOnly(ALL);
    }

    return (
        <>
            <Group label="تقديم من جوه التطبيق">
                <Callout title="سجّل مرة واحدة، وقدّم على أي وظيفة" tone="note">
                    بياناتك وسيرتك الذاتية بيتكتبوا مرة واحدة، وكل وظيفة ليها صفحة فيها خطوات التقديم: راجع بياناتك، ابعت الرسالة على إيميل الشركة أو رقمها اللي في الإعلان، وسجّل إنك قدّمت. <button type="button" className="sj-link" onClick={() => go('/register')}>سجّل بياناتك</button>
                </Callout>
            </Group>

            {canSuggest(profile) ? (
                <Group label="مناسب ليك" heading>
                    {suggestions.length === 0 ? (
                        <Callout title="مفيش وظيفة مناسبة دلوقتي" tone="note">
                            كل الوظايف المفتوحة إما قدّمت عليها أو مش مناسبة لبياناتك. القايمة تحت فيها كل الوظايف.
                        </Callout>
                    ) : (
                        <>
                            <p className="sj-count"><span>مرتّبة على حسب مؤهلك ومجالك وسكنك</span></p>
                            <div className="sj-list">
                                {suggestions.map(({ job, reasons }) => (
                                    <JobCard key={`fit-${job.id}`} job={job} appliedOn={apps[job.id]} onOpen={setOpenJob} reasons={reasons} />
                                ))}
                            </div>
                        </>
                    )}
                </Group>
            ) : (
                <Group label="مناسب ليك" heading>
                    <Callout title="سجّل بياناتك عشان نرشّح لك" tone="note">
                        لما تكتب مؤهلك ومجالك وسكنك، التطبيق بيرشّح لك الوظايف المناسبة ويقول لك كل وظيفة مناسبة ليه. <button type="button" className="sj-link" onClick={() => go('/register')}>سجّل بياناتك</button>
                    </Callout>
                </Group>
            )}

            <Group label="الفلترة" heading>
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
                    <FilterTable label="المنطقة" options={[ALL, ...AREA_LIST]} value={area} counts={areaCounts} onChange={setArea} tiles />
                    <FilterTable label="المجال" options={categories} value={category} counts={categoryCounts} onChange={setCategory} withIcons tiles />
                    <FilterTable label="المؤهل" options={edus} value={edu} counts={eduCounts} onChange={setEdu} twoColumns />
                    <FilterTable
                        label="الراتب"
                        options={[ALL, 'براتب مذكور فقط']}
                        value={salaryOnly}
                        counts={salaryCounts}
                        onChange={setSalaryOnly}
                    />
                </div>
                <p className="sj-count">
                    <span>بيظهر {visible.length} من {total} وظيفة · الأحدث الأول</span>
                    {filtering ? (
                        <button type="button" className="sj-reset" onClick={reset}>امسح الفلتر</button>
                    ) : null}
                </p>
            </Group>

            <Group label="الوظائف" heading>
                {visible.length === 0 ? (
                    <>
                        <p className="sj-empty-red">مفيش وظايف متاحة في المجال ده دلوقتي</p>
                        <Callout title="مفيش وظيفة بالمواصفات دي" tone="note">
                            جرّب تختار «الكل» في المنطقة أو المجال أو المؤهل، أو تمسح كلمة البحث.
                        </Callout>
                    </>
                ) : (
                    <div className="sj-list">
                        {visible.map((job) => (
                            <JobCard key={job.id} job={job} appliedOn={apps[job.id]} onOpen={setOpenJob} />
                        ))}
                    </div>
                )}
            </Group>


            <Group label="قبل ما تقدم">
                <Callout title="إزاي اتأكدنا" tone="note">
                    كل إعلان فتحناه على مصدره يوم {CHECKED} وتأكدنا إنه لسه شغال وفيه طريقة تقديم. الإعلانات اللي مش متأكدين منها 100% متحطتش. لو الإعلان اتقفل بعد كده، زر التقديم بيوديك على المصدر الأصلي.
                </Callout>
                <Callout title="الراتب" tone="warning">
                    «غير مذكور» معناها إن الإعلان نفسه مفيهوش رقم. اسأل عن الراتب في المقابلة قبل أي التزام.
                </Callout>
            </Group>

            <p className="sj-last-update">آخر تحديث: 20 ديسمبر</p>
        </>
    );
}

// الترتيب زي ما الشخص بيستخدم التطبيق: بياناته الأول، بعدها سيرته، وبعدها الوظايف.
const TABS = [
    { path: '/register', label: 'بياناتي' },
    { path: '/cv', label: 'سيرتي' },
    { path: '/', label: 'الوظايف' },
    { path: '/seekers', label: 'شغلني' },
    { path: '/employer', label: 'للشركات' },
    { path: '/follow', label: 'متابعة' },
    { path: '/complaint', label: 'شكوى' },
];

function tabFromPath(path: string) {
    const found = TABS.find((item) => item.path === path);
    return found ? found.path : '/';
}

export function App() {
    const allJobs = useJobs();
    const liveTotal = allJobs.filter((job) => job.status !== 'closed').length;
    // التحديث بيسحب آخر قايمة الوظايف من غير ما يقفل التطبيق، وبيقول آخر مرة اتحدّثت امتى.
    const [refreshing, setRefreshing] = useState(false);
    const [refreshedAt, setRefreshedAt] = useState<Date | null>(() => getLastLoadedAt());

    async function refreshNow() {
        setRefreshing(true);
        try {
            await loadApprovedJobs();
            setRefreshedAt(new Date());
        } finally {
            setRefreshing(false);
        }
    }

    const refreshedLabel = refreshedAt
        ? `آخر تحديث ${String(refreshedAt.getHours()).padStart(2, '0')}:${String(refreshedAt.getMinutes()).padStart(2, '0')}`
        : 'لسه ما اتحدّثش';
    const browser = useMemo(() => inAppBrowser(), []);
    const link = useMemo(() => appLink(), []);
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

    return (
        <FileCard lang="ar" dir="rtl">
            <Header title="رزق السوايسة" fact="وظايف السويس · نسخة تجريبية" count={liveTotal} onRefresh={refreshNow} refreshedLabel={refreshedLabel} busy={refreshing} />
            {browser ? (
                <Callout title={`إنت فاتح التطبيق من متصفح ${browser}`} tone="warning">
                    المتصفح ده بيمسح بياناتك لما تقفل التطبيق، فتسجيلك مش هيفضل محفوظ. انسخ اللينك وافتحه في كروم أو سفاري، وبعدها ثبّت التطبيق على الشاشة الرئيسية.
                    <br />
                    <CopyButton text={link} label="انسخ لينك التطبيق" />
                </Callout>
            ) : null}
            <nav className="sj-nav" aria-label="صفحات التطبيق">
                {TABS.map((item) => (
                    <button
                        key={item.path}
                        type="button"
                        className={tab === item.path ? 'sj-nav-link is-active' : 'sj-nav-link'}
                        onClick={() => {
                            setTab(item.path);
                            window.scrollTo({ top: 0, behavior: 'auto' });
                        }}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>
            {tab === '/register' ? <Register /> : tab === '/cv' ? <Cv /> : tab === '/follow' ? <Follow /> : tab === '/seekers' ? <Seekers /> : tab === '/employer' ? <Employer /> : tab === '/complaint' ? <Complaint /> : <JobsPage />}
            <Rating />
        </FileCard>
    );
}
