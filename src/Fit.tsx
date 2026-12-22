// «مناسب ليك»: المستخدم بيكتب مؤهلاته مرة واحدة (شهادة، سنين خبرة، مجالات،
// منطقة)، والتطبيق يرتب الإعلانات بالأقرب لمؤهلاته ويقول سبب الترشيح في سطر.
import React from 'react';
import { Caption, ChoiceRow, FileButton, Group, Paragraph, TextField, useLocalState } from './kit';
import { AREA_LIST, FIELD_LIST, Job, normalizeArea, shortSalary } from './jobs';
import { EDU_OPTIONS, emptyFit, fitOf, rankJobs, Fit } from './fit';
import { go } from './nav';

// سنين الخبرة كاختيارات قصيرة، والقيمة المخزنة هي الرقم اللي الترشيح بيستخدمه
// (الحد الأدنى للمدى، عشان ما نبالغش في خبرة حد).
export const YEARS_OPTIONS = [
    { label: 'أقل من سنة', value: 0 },
    { label: '1–3', value: 1 },
    { label: '4–6', value: 4 },
    { label: '7–10', value: 7 },
    { label: 'أكثر من 10', value: 11 },
];

export function useFit(): [Fit, (value: Fit) => void, { ready: boolean; message: string }] {
    const [fit, setFit, meta] = useLocalState<Fit>('rezq.fit.v1', emptyFit);
    // سيرة محفوظة من نسخة قديمة ممكن يكون فيها الحقول الجديدة ناقصة، فبنضمن
    // إن المجالات والخبرة مصفوفتين دايمًا قبل أي استخدام.
    const safe: Fit = {
        ...emptyFit,
        ...fit,
        fields: Array.isArray(fit.fields) ? fit.fields : [],
        area: fit.area ? normalizeArea(fit.area) : '',
        exp: Array.isArray(fit.exp) ? fit.exp : [],
    };
    return [safe, setFit, meta];
}

function ChipGrid({ options, picked, onToggle }: { options: string[]; picked: string[]; onToggle: (value: string) => void }) {
    return (
        <div className="chip-strip" role="group">
            {options.map((option) => {
                const on = picked.includes(option);
                return (
                    <button
                        key={option}
                        type="button"
                        aria-pressed={on}
                        className={on ? 'hchip is-on' : 'hchip'}
                        onClick={() => onToggle(option)}
                    >
                        <span>{option}</span>
                    </button>
                );
            })}
        </div>
    );
}

// رفع السيرة: بيتخزن على جهاز المستخدم بس (حتى ١.٥ ميجا)، ومبيتبعتش لأي حد.
function CvField({ fit, onChange }: { fit: Fit; onChange: (next: Fit) => void }) {
    const [error, setError] = React.useState('');
    return (
        <div className="sj-field">
            <span className="sj-label">سيرتك الذاتية (اختياري)</span>
            {fit.cv ? (
                <div className="cv-attached">
                    <span className="cv-name">{fit.cv.name}</span>
                    <button type="button" className="sj-link" onClick={() => onChange({ ...fit, cv: undefined })}>شيلها</button>
                </div>
            ) : (
                <label className="cv-pick">
                    <input
                    type="file"
                    className="cv-input-hidden"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(event) => {
                        const file = event.target.files && event.target.files[0];
                        if (!file) return;
                        if (file.size > 1.5 * 1024 * 1024) {
                            setError('الملف أكبر من ١.٥ ميجا. اختار ملف أصغر.');
                            return;
                        }
                        setError('');
                        const reader = new FileReader();
                        reader.onload = () => {
                            onChange({ ...fit, cv: { name: file.name, size: file.size, type: file.type, data: String(reader.result || '') } });
                        };
                        reader.readAsDataURL(file);
                    }}
                    />
                    <span className="cv-pick-text">اختار ملف السيرة</span>
                </label>
            )}
            <Caption>الملف بيفضل على جهازك بس، ومش بيتبعت لأي شركة ولا لأي حد.</Caption>
            {error ? <Caption>{error}</Caption> : null}
        </div>
    );
}

export function FitSetup({ fit, onChange, onDone }: { fit: Fit; onChange: (next: Fit) => void; onDone?: () => void }) {
    const fieldsOk = fit.fields.length > 0;
    const nameOk = String(fit.name || '').trim().split(/\s+/).length >= 2;
    const phoneOk = /^01\d{9}$/.test(String(fit.phone || '').replace(/[^0-9]/g, ''));
    const ready = !!fit.edu && fieldsOk && nameOk && phoneOk;
    // «اتحفظ» بتظهر لحظة بعد كل تغيير وبعدها تختفي، من غير أي تنبيه مزعج.
    const [saved, setSaved] = React.useState(false);
    const saveTimer = React.useRef<number | null>(null);
    function update(next: Fit) {
        onChange(next);
        setSaved(true);
        if (saveTimer.current) window.clearTimeout(saveTimer.current);
        saveTimer.current = window.setTimeout(() => setSaved(false), 1600);
    }
    // أول ما البيانات الأساسية تكتمل، الترشيح بيشتغل من غير زرار حفظ.
    React.useEffect(() => {
        if (ready && !fit.done) onChange({ ...fit, done: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, fit.done]);
    function toggle(list: string[], value: string) {
        return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    }
    return (
        <Group label="سجّل بياناتك" heading>
            <Paragraph>اكتب بياناتك مرة واحدة، والتطبيق يرتب لك الوظايف اللي تناسبك ويقولك السبب. بتتعدل في أي وقت، وكلها بتفضل على جهازك.</Paragraph>
            <div className={saved ? 'save-note is-on' : 'save-note'} aria-live="polite">{saved ? '✓ اتحفظ' : ''}</div>

            <TextField label="الاسم" value={fit.name} onChange={(value) => update({ ...fit, name: String(value) })} />
            <TextField
                label="رقم الموبايل"
                value={fit.phone}
                onChange={(value) => update({ ...fit, phone: String(value).replace(/[^0-9]/g, '').slice(0, 11) })}
            />
            <Caption>أرقام إنجليزية بس، ويبدأ بـ01.</Caption>

            <ChoiceRow
                label="الشهادة"
                options={EDU_OPTIONS.map((value) => ({ value, label: value }))}
                value={fit.edu}
                onChange={(value) => update({ ...fit, edu: value as Fit['edu'] })}
            />

            <Caption>سنين الخبرة</Caption>
            <ChipGrid
                options={YEARS_OPTIONS.map((item) => item.label)}
                picked={YEARS_OPTIONS.filter((item) => String(item.value) === String(fit.years || '')).map((item) => item.label)}
                onToggle={(label) => {
                    const picked = YEARS_OPTIONS.find((item) => item.label === label);
                    update({ ...fit, years: String(picked ? picked.value : '') });
                }}
            />

            <Caption>المجالات اللي بتشتغل فيها (تقدر تختار أكتر من واحد)</Caption>
            <ChipGrid options={FIELD_LIST} picked={fit.fields} onToggle={(value) => update({ ...fit, fields: toggle(fit.fields, value) })} />

            <Caption>منطقتك</Caption>
            <ChipGrid options={[...AREA_LIST]} picked={fit.area ? [fit.area] : []} onToggle={(value) => update({ ...fit, area: fit.area === value ? '' : value })} />

            <CvField fit={fit} onChange={update} />

            {ready ? null : (
                <Caption>كل اختيار بيتحفظ لوحده. لما تختار الشهادة ومجال، الترشيح بيشتغل على طول.</Caption>
            )}
            <div className="sj-actions">
                <FileButton
                    variant="primary"
                    onClick={() => {
                        onChange({ ...fit, done: true });
                        if (onDone) onDone();
                    }}
                >
                    كمّل للوظايف
                </FileButton>
            </div>
            <div className="sj-actions">
                <button
                    type="button"
                    className="skip-link"
                    onClick={() => {
                        try {
                            window.localStorage.setItem('rezq.skip.v1', '1');
                        } catch {
                            /* ignore */
                        }
                        go('/jobs');
                    }}
                >
                    شوف الوظايف من غير تسجيل
                </button>
            </div>
        </Group>
    );
}

export function FitScreen({ jobs, onOpen }: { jobs: Job[]; onOpen: (id: string) => void }) {
    const [fit, setFit] = useFit();
    if (!fit.done) return <FitSetup fit={fit} onChange={setFit} />;

    const ranked = rankJobs(jobs.filter((job) => job.status !== 'closed'), fit);
    // «الأنسب ليك» = نفس مجموعة فلتر «المناسب ليّا» بالظبط في صفحة الوظايف.
    const strong = ranked.filter((item) => item.fit.matched);
    // الوظايف اللي الإعلان ساكت عن مؤهلها أو خبرتها بتظهر تحت كـ«مناسبة جزئيًا»،
    // مش بتترمي، بس مش بتتحسب في العدد الأساسي.
    const rest = ranked.filter((item) => !item.fit.matched && item.fit.partial).slice(0, 20);

    return (
        <>
            <Group label="مناسب ليك" heading>
                <Paragraph>
                    {fit.edu} · خبرة {fit.years || '0'} سنة{fit.area ? ` · ${fit.area}` : ''}
                    {fit.fields.length ? ` · ${fit.fields.slice(0, 3).join('، ')}` : ''}
                </Paragraph>
                <p className="sj-count">
                    <span>{strong.length} وظيفة مناسبة ليك من {ranked.length}</span>
                </p>
                <div className="sj-actions">
                    <FileButton variant="secondary" compact onClick={() => setFit({ ...fit, done: false })}>
                        عدّل بياناتي
                    </FileButton>
                </div>
            </Group>

            {strong.length === 0 ? (
                <Group label="مفيش ترشيح قوي دلوقتي">
                    <Paragraph>مفيش إعلان مفتوح بيطابق مؤهلاتك بشكل واضح دلوقتي. تحت فيه وظايف قريبة وممكن تناسبك.</Paragraph>
                </Group>
            ) : null}

            {[['الأنسب ليك', strong], ['قريبة من مؤهلاتك', rest]] .map(([title, list]) => {
                const items = list as { job: Job; fit: ReturnType<typeof fitOf> }[];
                if (!items.length) return null;
                return (
                    <Group key={String(title)} label={String(title)} heading>
                        <div className="sj-list">
                            {items.map(({ job, fit: result }) => (
                                <article key={job.id} className="sj-card">
                                    <h3 className="sj-title">{job.title}</h3>
                                    <p className="sj-company">{job.company}</p>
                                    <div className={result.partial ? 'fit-reason is-partial' : 'fit-reason'}>{result.reason}</div>
                                    {result.partial ? <div className="fit-partial">مناسبة جزئيًا</div> : null}
                                    <div className="sj-facts">
                                        <div className="sj-fact">
                                            <span className="sj-k">الراتب</span>
                                            <span className={job.salaryKnown ? 'sj-v sj-salary' : 'sj-v'}>{shortSalary(job.salary)}</span>
                                        </div>
                                    </div>
                                    <div className="sj-actions">
                                        <FileButton variant="primary" compact onClick={() => onOpen(job.id)}>
                                            التفاصيل
                                        </FileButton>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </Group>
                );
            })}
        </>
    );
}
