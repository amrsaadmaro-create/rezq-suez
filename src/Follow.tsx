import React, { useMemo, useState } from 'react';
import { Callout, Group, Paragraph, Text, TextField } from './kit';
import { byPhone, lookup, LookupResult, STAGES, Stage } from './lookup';
import { clean, useApplications, useProfile } from './store';
import { shortDate } from './JobPage';

// تاريخ التقديم بيتخزن ISO كامل؛ بنعرضه 21/12/2026 بدل النص الخام.
function appliedDate(value: any) {
    const text = typeof value === 'string' ? value : '';
    if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return shortDate(text.slice(0, 10));
    return text;
}
import { useCode } from './code';
import { go } from './nav';
import { useJobs } from './jobs';
import { statusNotifs } from './Notifications';

// المراحل: نقطة على خط واحد. اللي وصلها مليانة وكحلي، اللي بعده فاضي ورصاصي،
// والخط كحلي لحد آخر مرحلة وصلها. آخر نقطة بتبقى خضرا أو حمرا لما القرار ينزل.
function stageIndex(stage: Stage) {
    if (stage === 'viewed') return 1;
    if (stage === 'accepted' || stage === 'rejected') return 2;
    return 0;
}

function decisionLabel(stage: Stage) {
    if (stage === 'accepted') return 'تم القبول';
    if (stage === 'rejected') return 'تم الرفض';
    return 'القبول أو الرفض';
}

function Stepper({ stage }: { stage: Stage }) {
    const current = stageIndex(stage);
    return (
        <ol className="sj-steps">
            {STAGES.map((item, index) => {
                const isDecision = item.key === 'decision';
                const decided = isDecision && (stage === 'accepted' || stage === 'rejected');
                const classes = ['sj-step'];
                if (index <= current) classes.push('is-done');
                if (index === current) classes.push('is-current');
                if (decided) classes.push('is-boxed');
                if (isDecision && stage === 'accepted') classes.push('is-accepted');
                if (isDecision && stage === 'rejected') classes.push('is-rejected');
                return (
                    <li key={item.key} className={classes.join(' ')}>
                        {decided ? (
                            <span className={`sj-decision is-${stage}`}>
                                {decisionLabel(stage)}
                                {stage === 'rejected' ? <small>حظ أوفر في وظيفة أخرى</small> : null}
                            </span>
                        ) : (
                            <span className="sj-step-label">{isDecision ? decisionLabel(stage) : item.label}</span>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

type RequestRow = {
    key: string;
    title: string;
    company: string;
    date: string;
    stage?: Stage;
    closed?: boolean;
};

// طلب قديم = اتقفل أو القرار نزل فيه. اللي لسه بيتشاف أو اتقدّم = طلب حالي.
function isPast(row: RequestRow) {
    return row.stage === 'accepted' || row.stage === 'rejected' || row.closed === true;
}

const WHATSAPP = 'https://wa.me/201554888862';

export function Follow() {
    const [profile] = useProfile();
    const [apps] = useApplications();
    const [storedCode] = useCode();
    // useJobs بترجّع القايمة نفسها مش [قايمة]، وكان الفك ده بياخد أول وظيفة بس
    // فشاشة «تقديماتي» كانت بتقع أول ما يكون فيه تقديم محفوظ.
    const jobs = useJobs();
    const [code, setCode] = useState('');
    // الرقم المسجل في البروفايل المحلي بيتحط جاهز، عشان اللي قدّم من الجهاز ده
    // يشوف طلباته على طول من غير ما يكتب رقمه تاني. مفيش أي قراءة من بره.
    const [phone, setPhone] = useState(clean(profile.phone));
    const [mode, setMode] = useState<'phone' | 'code'>('phone');
    const [showLookup, setShowLookup] = useState(false);
    const [result, setResult] = useState<LookupResult | null>(null);
    const [busy, setBusy] = useState(false);
    const [tab, setTab] = useState<'current' | 'past'>('current');

    // طلبات الجهاز + طلبات الشيت (لما يتابع برقمه) في قايمة واحدة، والشيت بيغلب
    // لأنه هو اللي فيه الحالة الحقيقية اللي الشركة محدّثاها.
    const rows = useMemo<RequestRow[]>(() => {
        const map = new Map<string, RequestRow>();
        Object.entries(apps).forEach(([jobId, date]) => {
            const job = jobs.find((item) => item.id === jobId);
            map.set(jobId, {
                key: jobId,
                title: job ? job.title : 'وظيفة',
                company: job ? job.company : '',
                date: appliedDate(date),
                closed: job ? job.status === 'closed' : false,
            });
        });
        if (result && result.ok) {
            result.applications.forEach((row) => {
                const key = row.jobId || row.title;
                map.set(key, {
                    key,
                    title: row.title,
                    company: row.company,
                    date: row.date,
                    stage: row.stage,
                    closed: map.get(key)?.closed,
                });
            });
        }
        return Array.from(map.values());
    }, [apps, jobs, result]);

    const current = rows.filter((row) => !isPast(row));
    const past = rows.filter((row) => isPast(row));
    const shown = tab === 'current' ? current : past;

    async function run() {
        setBusy(true);
        const answer = mode === 'phone'
            ? await byPhone(phone)
            : await lookup(code, {
                code: storedCode,
                name: clean(profile.name),
                applied: apps,
            });
        setResult(answer);
        if (answer.ok) {
            statusNotifs(answer.applications.map((row) => ({ jobId: row.jobId, title: row.title, stage: row.stage })));
        }
        setBusy(false);
    }

    const lookupForm = (
        <div className="sj-form ft-lookup">
            {mode === 'phone' ? (
                <>
                    <TextField label="رقم الموبايل اللي سجلت بيه" value={phone} onChange={setPhone} />
                    <button type="button" className="ft-cta" onClick={() => { void run(); }}>
                        {busy ? 'بندوّر…' : 'هات طلباتي'}
                    </button>
                    <button type="button" className="sj-link" onClick={() => { setMode('code'); setResult(null); }}>معايا الكود بدل الرقم</button>
                </>
            ) : (
                <>
                    <TextField label="رقم الكود" value={code} onChange={setCode} />
                    <p className="sj-hint">مثال: K7M9XQ2T</p>
                    <button type="button" className="ft-cta" onClick={() => { void run(); }}>
                        {busy ? 'بندوّر…' : 'هات طلباتي بالكود'}
                    </button>
                    <button type="button" className="sj-link" onClick={() => { setMode('phone'); setResult(null); }}>أدخل بالموبايل بدل الكود</button>
                </>
            )}
        </div>
    );

    return (
        <div className="ft-page">
            <Group>
                <div className="ft-head">
                    <h2 className="ft-title">تتبع وظيفتي</h2>
                    <p className="ft-lead">متابعة طلباتك بدون تسجيل دخول</p>
                </div>

                <div className="ft-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'current'}
                        className={tab === 'current' ? 'ft-tab is-on' : 'ft-tab'}
                        onClick={() => setTab('current')}
                    >
                        طلباتي الحالية ({current.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'past'}
                        className={tab === 'past' ? 'ft-tab is-on' : 'ft-tab'}
                        onClick={() => setTab('past')}
                    >
                        طلباتي السابقة ({past.length})
                    </button>
                </div>

                {result && !result.ok ? (
                    <Callout title="مفيش نتيجة" tone="warning">{result.message}</Callout>
                ) : null}

                {shown.length === 0 ? (
                    <div className="ft-empty">
                        <p className="ft-empty-title">
                            {tab === 'current' ? 'مفيش طلبات حالية على الجهاز ده.' : 'مفيش طلبات سابقة لسه.'}
                        </p>
                        <p className="ft-empty-text">
                            {tab === 'current'
                                ? 'قدّمت على وظيفة؟ اكتب رقم موبايلك وهنجيب طلباتك من عندنا بحالتها، حتى لو قدّمت من موبايل تاني.'
                                : 'أي طلب يتقفل أو ينزل فيه قرار هينتقل هنا لوحده.'}
                        </p>
                        {tab === 'current' && !showLookup ? (
                            <button type="button" className="sj-link" onClick={() => setShowLookup(true)}>هات طلباتي برقم الموبايل</button>
                        ) : null}
                    </div>
                ) : (
                    <div className="sj-list">
                        {shown.map((row) => (
                            <article className="sj-card" key={row.key}>
                                <h3 className="sj-title">{row.title}</h3>
                                {row.company ? <p className="sj-company">{row.company}</p> : null}
                                {row.date ? <p className="sj-step-date">قدّمت يوم {row.date}</p> : null}
                                {row.stage ? (
                                    <Stepper stage={row.stage} />
                                ) : (
                                    <p className="ft-note">الحالة بتظهر بعد ما تتابع برقم الموبايل.</p>
                                )}
                            </article>
                        ))}
                    </div>
                )}

                {showLookup || (result && !result.ok) ? lookupForm : null}

                {result && result.ok ? (
                    <Text>
                        <Paragraph>
                            {result.code ? `كودك: ${result.code} · ` : ''}
                            {result.name ? `${result.name} — ` : ''}
                            {`${result.applications.length} طلب في الشيت.`}
                        </Paragraph>
                    </Text>
                ) : null}
            </Group>

            <div className="ft-bar">
                <button type="button" className="ft-cta" onClick={() => go('/jobs')}>اطلب جديد</button>
                <a className="ft-wa" href={WHATSAPP} aria-label="كلمنا على واتساب" rel="noopener">
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                        <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1a11 11 0 0 1-4.4-2.8 9 9 0 0 1-1.9-3c-.2-.7-.1-1.3.2-1.8.2-.3.5-.6.7-.7.2-.1.5-.1.7 0 .2 0 .4 0 .6.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6a7 7 0 0 0 3.1 2.6c.3.1.5.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.4 0 .2 0 .9-.2 1.2Z"/>
                    </svg>
                </a>
            </div>
        </div>
    );
}
