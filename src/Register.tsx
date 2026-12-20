import React from 'react';
import { go } from './nav';
import { newCode, useCode } from './code';
import React, { useMemo, useState } from 'react';
import { ButtonLink, Callout, Caption, ChoiceRow, CopyButton, FileButton, Group, Link, Paragraph, Text, TextField } from './kit';
import { SecretField } from './kit';
import { FIELD_LIST } from './jobs';
import { saveRegistration } from './lookup';
import { SkillItem } from './store';
import { postToInbox, stampRef } from './send';
import {
    ageNumber,
    areas,
    clean,
    dateTimeText,
    toEnglishDigits,
    experienceOptions,
    genders,
    militaryOptions,
    phoneDigits,
    profileErrors,
    Profile,
    qualifications,
    useProfile,
} from './store';

// التسجيل بيتبعت لوحده على إيميل التطبيق (amrsaadmaro@gmail.com) من غير أي خطوة من الزاير.
const SUBMIT_EMAIL = 'amrsaadmaro@gmail.com';
const SUBMIT_SUBJECT = 'تسجيل رزق السوايسة';

// ترتيب الحقول زي ما الشخص بيملاها، واسم كل حقل عشان رسالة النقص تسمّيه.
const FIELD_ORDER: (keyof Profile)[] = ['name', 'phone', 'age', 'email', 'qualification', 'military', 'gender', 'experience', 'years'];
const FIELD_LABELS: Record<string, string> = {
    name: 'الاسم الرباعي',
    phone: 'رقم الموبايل',
    age: 'السن',
    email: 'الإيميل',
    qualification: 'المؤهل',
    military: 'الموقف من التجنيد',
    gender: 'النوع',
    experience: 'الخبرة',
    years: 'سنين الخبرة',
};

// مرجع ثابت لكل تسجيل: الوقت + الموبايل. بيستخدم عشان الشيت مايتكررش فيه نفس التسجيل.
export function registrationRef(phone: string, at: Date) {
    return stampRef('RZ', phone, at);
}

// مستويات المهارة والقايم اللي بتختار منها.
export const LEVELS = ['مبتدئ', 'متوسط', 'متقدم', 'ممتاز'];
export const LICENSE_TYPES = ['مهنية أولى', 'مهنية تانية', 'مهنية تالتة', 'خاصة', 'موتوسيكل'];

// مهارة واحدة كارت: الاسم + الدرجة + شيلها، وتحتها إضافة مهارة جديدة من مربع فاضي.
export function SkillCards({
    items,
    onChange,
    suggestions,
    addLabel,
}: {
    items: SkillItem[];
    onChange: (next: SkillItem[]) => void;
    suggestions: string[];
    addLabel: string;
}) {
    const [name, setName] = React.useState('');
    const [level, setLevel] = React.useState(LEVELS[1]);
    const list = items || [];
    function add() {
        const cleanName = name.trim();
        if (!cleanName) return;
        if (list.some((item) => item.name.trim() === cleanName)) {
            setName('');
            return;
        }
        onChange([...list, { name: cleanName, level }]);
        setName('');
    }
    return (
        <div className="sj-cards">
            {list.map((item, index) => (
                <div className="sj-skill-card" key={`${item.name}-${index}`}>
                    <span className="sj-skill-name">{item.name}</span>
                    <select
                        className="sj-skill-level"
                        value={item.level}
                        aria-label={`درجة ${item.name}`}
                        onChange={(event) => {
                            const next = list.slice();
                            next[index] = { ...item, level: event.target.value };
                            onChange(next);
                        }}
                    >
                        {LEVELS.map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                    <button
                        type="button"
                        className="sj-skill-x"
                        aria-label={`شيل ${item.name}`}
                        onClick={() => onChange(list.filter((_, position) => position !== index))}
                    >
                        ×
                    </button>
                </div>
            ))}
            <div className="sj-skill-add">
                <input
                    className="sj-skill-input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={addLabel}
                    list={`sugg-${addLabel}`}
                />
                <datalist id={`sugg-${addLabel}`}>
                    {suggestions.map((value) => <option key={value} value={value} />)}
                </datalist>
                <select className="sj-skill-level" value={level} onChange={(event) => setLevel(event.target.value)} aria-label="الدرجة">
                    {LEVELS.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
                <button type="button" className="sj-skill-add-btn" onClick={add}>أضف</button>
            </div>
        </div>
    );
}

// رخصة القيادة: مربعات اختيار متعددة، أي واحدة مش معلّمة معناها مش معاه.
export function LicenseChips({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
    const picked = value || [];
    return (
        <div className="sj-license-chips">
            {LICENSE_TYPES.map((item) => {
                const on = picked.includes(item);
                return (
                    <button
                        key={item}
                        type="button"
                        aria-pressed={on}
                        className={on ? 'sj-license-chip is-on' : 'sj-license-chip'}
                        onClick={() => onChange(on ? picked.filter((entry) => entry !== item) : [...picked, item])}
                    >
                        {on ? '✓ ' : ''}{item}
                    </button>
                );
            })}
        </div>
    );
}

// عدّاد رقمي بسيط (0 لـ 50) للسنين: أزرار - و + وقايمة، مش كتابة حرة.
export function NumberStepper({ value, onChange }: { value: string; onChange: (next: string) => void }) {
    const current = Number(String(value || '').replace(/[^0-9]/g, '')) || 0;
    return (
        <div className="sj-stepper-row">
            <button type="button" className="sj-stepper-btn" aria-label="أقل" onClick={() => onChange(String(Math.max(0, current - 1)))}>−</button>
            <select className="sj-stepper-select" value={String(current)} onChange={(event) => onChange(event.target.value)} aria-label="سنين الخبرة">
                {Array.from({ length: 51 }, (_, index) => String(index)).map((year) => (
                    <option key={year} value={year}>{year}</option>
                ))}
            </select>
            <button type="button" className="sj-stepper-btn" aria-label="أكثر" onClick={() => onChange(String(Math.min(50, current + 1)))}>+</button>
        </div>
    );
}

// عدّاد السنة: صندوق لوحده فيه [−] السنة [+]، والأزرار على جنب السنة.
// مفيش كتابة حرة ومفيش قايمة؛ السنة بتبدأ بقيمة ظاهرة (2020) مش شرطة.
const DEFAULT_YEAR = 2020;

export function YearStepper({ label, value, onChange }: { label: string; value: string; onChange: (next: string) => void }) {
    const current = Number(String(value || '').replace(/[^0-9]/g, '')) || DEFAULT_YEAR;
    const now = new Date().getFullYear();
    const step = (delta: number) => onChange(String(Math.min(now, Math.max(1970, current + delta))));
    return (
        <div className="sj-stepper">
            <span className="file-label">{label}</span>
            <div className="sj-stepper-row">
                <button type="button" className="sj-stepper-btn" aria-label={`${label}: أقل`} onClick={() => step(-1)}>−</button>
                <span className="sj-stepper-value" aria-live="polite">{current}</span>
                <button type="button" className="sj-stepper-btn" aria-label={`${label}: أكثر`} onClick={() => step(1)}>+</button>
            </div>
        </div>
    );
}

// عدّاد رقمي بسيط (0 لـ 50) للسنين: أزرار - و + وقايمة، مش كتابة حرة.
export function NumberStepper({ value, onChange }: { value: string; onChange: (next: string) => void }) {
    const current = Number(String(value || '').replace(/[^0-9]/g, '')) || 0;
    return (
        <div className="sj-stepper-row">
            <button type="button" className="sj-stepper-btn" aria-label="أقل" onClick={() => onChange(String(Math.max(0, current - 1)))}>−</button>
            <select className="sj-stepper-select" value={String(current)} onChange={(event) => onChange(event.target.value)} aria-label="سنين الخبرة">
                {Array.from({ length: 51 }, (_, index) => String(index)).map((year) => (
                    <option key={year} value={year}>{year}</option>
                ))}
            </select>
            <button type="button" className="sj-stepper-btn" aria-label="أكثر" onClick={() => onChange(String(Math.min(50, current + 1)))}>+</button>
        </div>
    );
}

// عدّاد السنة: أزرار - و + وقايمة سنين، مش كتابة حرة عشان مفيش سنة غلط.
export function YearStepper({ label, value, onChange }: { label: string; value: string; onChange: (next: string) => void }) {
    const now = new Date().getFullYear();
    const years: string[] = [];
    for (let year = now; year >= now - 50; year -= 1) years.push(String(year));
    const current = String(value || '');
    const index = years.indexOf(current);
    function step(delta: number) {
        const start = index >= 0 ? index : 0;
        const next = Math.min(years.length - 1, Math.max(0, start + delta));
        onChange(years[next]);
    }
    return (
        <div className="sj-stepper">
            <span className="file-label">{label}</span>
            <div className="sj-stepper-row">
                <button type="button" className="sj-stepper-btn" aria-label={`${label}: أقل`} onClick={() => step(1)}>−</button>
                <select className="sj-stepper-select" value={current} onChange={(event) => onChange(event.target.value)} aria-label={label}>
                    <option value="">—</option>
                    {years.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
                <button type="button" className="sj-stepper-btn" aria-label={`${label}: أكثر`} onClick={() => step(-1)}>+</button>
            </div>
        </div>
    );
}

export function Register() {
    const [profile, setProfile, saved] = useProfile();
    const [code, setCode] = useCode();
    const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>({});
    // اللي سجل قبل كده بيفتح على بياناته المحفوظة على طول: مش بنسأله تاني.
    const alreadyRegistered = Boolean(code) && Object.keys(profileErrors(profile)).length === 0;
    const [sent, setSent] = useState(alreadyRegistered);
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>(alreadyRegistered ? 'sent' : 'idle');
    // البيانات بتتحمّل بعد أول رسم، فبنفتح الملخص أول ما تتأكد مرة واحدة بس.
    const autoOpened = React.useRef(false);
    React.useEffect(() => {
        if (!autoOpened.current && alreadyRegistered) {
            autoOpened.current = true;
            setSent(true);
            setStatus('sent');
        }
    }, [alreadyRegistered]);
    const [note, setNote] = useState('');
    const [reference, setReference] = useState('');
    const [attempted, setAttempted] = useState(false);

    function set<K extends keyof Profile>(key: K, value: Profile[K]) {
        const next = key === 'phone' || key === 'years' ? (toEnglishDigits(String(value)) as Profile[K]) : value;
        setProfile({ ...profile, [key]: next });
        setErrors((current) => ({ ...current, [key]: undefined }));
    }

    const summary = useMemo(() => {
        const years = clean(profile.years);
        return [
            'تسجيل في رزق السوايسة',
            `الاسم: ${clean(profile.name)}`,
            `الموبايل: ${phoneDigits(profile.phone)}`,
            `السن: ${ageNumber(profile.age)}`,
            ...(clean(profile.email) ? [`الإيميل: ${clean(profile.email)}`] : []),
            ...(clean(profile.specialty) ? [`التخصص: ${clean(profile.specialty)}`] : []),
            `المؤهل: ${profile.qualification}`,
            `التجنيد: ${profile.military}`,
            `النوع: ${profile.gender}`,
            `الخبرة: ${profile.experience}${profile.experience === 'عندي خبرة' && years ? ` (${years} سنة)` : ''}`,
            ...(profile.area ? [`السكن: ${profile.area}`] : []),
        ].join('\n');
    }, [profile, reference]);

    async function submit() {
        const next = profileErrors(profile);
        setErrors(next);
        setAttempted(true);
        const missing = FIELD_ORDER.filter((key) => next[key]);
        if (missing.length > 0) {
            // مفيش تسجيل والحقول ناقصة: بنسمّي كل حقل ناقص، وبنوّدي الشخص لأول حقل.
            setTimeout(() => {
                const target = document.querySelector(`[data-field="${missing[0]}"]`);
                if (target && typeof target.scrollIntoView === 'function') {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 50);
            return;
        }
        const at = new Date();
        const phone = phoneDigits(profile.phone);
        const ref = registrationRef(phone, at);
        // رقم الكود بيتولّد مرة واحدة عند أول تسجيل، وبيفضل مع الشخص بعد كده.
        const activeCode = code || newCode();
        if (!code) setCode(activeCode);
        setReference(ref);
        setSent(true);
        setStatus('sending');
        setNote('');
        // السجل الحقيقي بقى في الشيت: بنكتبه الأول، ومش بنقول «تم» غير لما الخدمة تأكد السطر.
        const sheetFields: Record<string, string> = {
            code: activeCode,
            ref,
            name: clean(profile.name),
            phone,
            age: ageNumber(profile.age),
            email: clean(profile.email),
            specialty: clean(profile.specialty),
            notes: [
                clean(profile.roles),
                [clean(profile.expFrom), clean(profile.expTo)].filter(Boolean).join(' - '),
                (profile.skillList || []).map((item) => `${item.name} (${item.level})`).join(' · '),
                (profile.computers || []).map((item) => `${item.name} (${item.level})`).join(' · '),
                (profile.licenses || []).length > 0 ? `رخصة: ${(profile.licenses || []).join(' · ')}` : '',
            ].filter(Boolean).join(' | '),
            qualification: profile.qualification,
            military: profile.military,
            gender: profile.gender,
            experience: profile.experience,
            years: clean(profile.years),
            area: profile.area,
            expFrom: clean(profile.expFrom),
            expTo: clean(profile.expTo),
            skills: (profile.skillList || []).map((item) => `${item.name}:${item.level}`).join('، '),
            computers: (profile.computers || []).map((item) => `${item.name}:${item.level}`).join('، '),
            licenses: (profile.licenses || []).join('، '),
            salary: clean(profile.salary),
            status: profile.experience,
            date: dateTimeText(at),
        };
        const confirmed = await saveRegistration(sheetFields);
        const result = await postToInbox({
            'المرجع': ref,
            'رقم الكود': activeCode,
            'الاسم الرباعي': clean(profile.name),
            'الموبايل': phone,
            'السن': ageNumber(profile.age),
            'التخصص': clean(profile.specialty),
            'الإيميل': clean(profile.email),
            'المؤهل': profile.qualification,
            'الموقف من التجنيد': profile.military,
            'النوع': profile.gender,
            'الخبرة': profile.experience,
            'سنين الخبرة': clean(profile.years),
            'السكن': profile.area,
            'التاريخ': dateTimeText(at),
        }, `${SUBMIT_SUBJECT} — ${ref}`, clean(profile.email) || undefined);
        setStatus(confirmed ? 'sent' : 'failed');
        setNote(confirmed ? result.message : 'مفيش تأكيد من سجل التسجيلات');
    }

    if (sent) {
        return (
            <Group label="تم" heading>
                <Callout
                    title={status === 'sent' ? (alreadyRegistered ? 'بياناتك محفوظة' : 'تم إرسال تسجيلك') : status === 'sending' ? 'بنبعت تسجيلك' : 'التسجيل مابعتش لوحده'}
                    tone={status === 'failed' ? 'warning' : 'note'}
                >
                    {status === 'sent'
                        ? 'تسجيلك اتسجل في كشف التسجيلات، وأكدنا السطر. بياناتك كمان محفوظة على جهازك، وبتدخل لوحدها في أي تقديم، وتقدر تتابع تقديماتك برقم موبايلك من أي جهاز.'
                        : status === 'sending'
                            ? 'استنى ثانية واحدة.'
                            : 'الإرسال التلقائي مارجعش تأكيد، فمش بنقول إنه وصل. ابعت السجل من الإيميل أو انسخه وابعته بنفسك — البيانات جاهزة تحت.'}
                    {status === 'failed' && note ? ` (${note})` : ''}
                </Callout>
                <div className="sj-code">
                    <SecretField label="رقم الكود بتاعك" value={code} readOnly />
                    <p className="sj-code-note">احتفظ بالكود ده. بيه تتابع وظايفك. اضغط علامة العين لو عايز تشوفه.</p>
                </div>
                <Text>
                    <Paragraph>{summary.split('\n').map((line) => <span key={line}>{line}<br /></span>)}</Paragraph>
                </Text>
                <div className="sj-actions">
                    {status === 'sent' ? null : (
                        <ButtonLink href={`mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(`${SUBMIT_SUBJECT} - ${reference}`)}&body=${encodeURIComponent(summary)}`} variant="primary" compact>ابعت على الإيميل</ButtonLink>
                    )}
                    <CopyButton text={summary} label="انسخ البيانات" />
                </div>
                <div className="sj-actions">
                    <button type="button" className="sj-link" onClick={() => go('/')}>كمّل للوظايف وقدّم</button>
                    <button type="button" className="sj-link" onClick={() => go('/follow')}>متابعة تقديماتي</button>
                </div>
                <div className="sj-form">
                    <FileButton variant="secondary" compact onClick={() => { setSent(false); setStatus('idle'); }}>تعديل البيانات</FileButton>
                    {status === 'failed' ? <FileButton variant="primary" compact onClick={() => { void submit(); }}>جرّب تبعتها تاني</FileButton> : null}
                </div>
                <div className="sj-actions">
                    <button type="button" className="sj-link" onClick={() => go('/cv')}>شوف سيرتي الذاتية</button>
                </div>
                {saved.ready && saved.message ? <Caption>{saved.message}</Caption> : null}
            </Group>
        );
    }

    const missingNow = attempted ? FIELD_ORDER.filter((key) => errors[key]) : [];

    return (
        <Group label="تسجيل" heading>
            {code ? (
                <div className="sj-have-code">
                    <SecretField label="كودك" value={code} readOnly />
                    <button type="button" className="sj-link" onClick={() => go('/follow')}>تابع تقديماتك</button>
                </div>
            ) : (
                <p className="sj-have-code">
                    عندك كود من قبل؟ <button type="button" className="sj-link" onClick={() => go('/follow')}>تابع تقديماتك</button>
                </p>
            )}
            <div className="sj-form">
            {missingNow.length > 0 ? (
                <Callout title="لسه فيه حقول مطلوبة ناقصة" tone="warning">
                    {`ناقص: ${missingNow.map((key) => FIELD_LABELS[key]).join('، ')}. كمّلهم الأول، وبعد كده التسجيل بيكمل.`}
                </Callout>
            ) : null}
            <div className="sj-field" data-field="name">
                <SecretField label="الاسم الرباعي (مطلوب)" value={profile.name} onChange={(value) => set('name', value)} />
                {errors.name ? <Caption>{errors.name}</Caption> : null}
            </div>
            <div className="sj-field" data-field="phone">
                <SecretField label="رقم الموبايل (مطلوب)" value={profile.phone} onChange={(value) => set('phone', value)} />
                {errors.phone ? <Caption>{errors.phone}</Caption> : null}
                <Caption>أرقام إنجليزية فقط</Caption>
            </div>
            <div className="sj-field" data-field="email">
                <SecretField label="الإيميل (اختياري)" value={profile.email} onChange={(value) => set('email', value)} />
                {errors.email ? <Caption>{errors.email}</Caption> : null}
            </div>
            <div className="sj-field" data-field="age">
                <SecretField label="السن (مطلوب، من 18 لـ 50 سنة)" value={profile.age} onChange={(value) => set('age', value)} />
                {errors.age ? <Caption>{errors.age}</Caption> : null}
            </div>
            <div className="sj-field" data-field="specialty">
                <ChoiceRow label="المجال (مطلوب)" options={FIELD_LIST.map((value) => ({ value, label: value }))} value={profile.specialty} onChange={(value) => set('specialty', value)} twoColumns />
                {errors.specialty ? <Caption>{errors.specialty}</Caption> : null}
            </div>
            <div className="sj-field" data-field="qualification">
                <ChoiceRow label="المؤهل (مطلوب)" options={qualifications.map((value) => ({ value, label: value }))} value={profile.qualification} onChange={(value) => set('qualification', value)} twoColumns />
                {errors.qualification ? <Caption>{errors.qualification}</Caption> : null}
            </div>
            <div className="sj-field" data-field="military">
                <ChoiceRow label="الموقف من التجنيد (مطلوب)" options={militaryOptions.map((value) => ({ value, label: value }))} value={profile.military} onChange={(value) => set('military', value)} />
                {errors.military ? <Caption>{errors.military}</Caption> : null}
            </div>
            <div className="sj-field" data-field="gender">
                <ChoiceRow label="النوع (مطلوب)" options={genders.map((value) => ({ value, label: value }))} value={profile.gender} onChange={(value) => set('gender', value)} />
                {errors.gender ? <Caption>{errors.gender}</Caption> : null}
            </div>
            <div className="sj-field" data-field="experience">
                <ChoiceRow label="الخبرة (مطلوب)" options={experienceOptions.map((value) => ({ value, label: value }))} value={profile.experience} onChange={(value) => set('experience', value)} />
                {errors.experience ? <Caption>{errors.experience}</Caption> : null}
            </div>
            {profile.experience === 'عندي خبرة' ? (
                <>
                    <div className="sj-field" data-field="years">
                        <span className="file-label">سنين الخبرة (مطلوب مع الخبرة)</span>
                        <NumberStepper value={profile.years} onChange={(value) => set('years', value)} />
                        {errors.years ? <Caption>{errors.years}</Caption> : null}
                    </div>
                </>
            ) : null}
            <div className="sj-field" data-field="area">
                <ChoiceRow label="ساكن فين (مطلوب للسيرة)" options={areas.map((value) => ({ value, label: value }))} value={profile.area} onChange={(value) => set('area', value)} twoColumns />
            </div>
            <div className="sj-field" data-field="roles">
                <label className="file-label" htmlFor="exp-roles">الخبرة العملية (مطلوب للسيرة، اكتبها بالتفصيل)</label>
                <textarea
                    id="exp-roles"
                    className="sj-textarea"
                    rows={4}
                    value={profile.roles}
                    onChange={(event) => set('roles', event.target.value)}
                    placeholder="مثال: فني كهرباء في شركة النيل من 2019 لـ 2023، ومسؤول صيانة في مصنع السويس من 2023 لحد دلوقتي"
                />
                <div className="sj-years">
                    <YearStepper label="من سنة" value={profile.expFrom} onChange={(value) => set('expFrom', value)} />
                    <YearStepper label="لسنة" value={profile.expTo} onChange={(value) => set('expTo', value)} />
                </div>
            </div>
            <div className="sj-field" data-field="skills">
                <span className="file-label">المهارات (مطلوب للسيرة: اكتب المهارة واختار درجتها)</span>
                <SkillCards
                    items={profile.skillList}
                    onChange={(items) => set('skillList', items)}
                    suggestions={['انجليزي', 'عربي', 'قيادة', 'تواصل', 'عمل جماعي', 'تفاوض', 'إكسل']}
                    addLabel="أضف مهارة جديدة"
                />
            </div>
            <div className="sj-field" data-field="computers">
                <span className="file-label">الكمبيوتر (اختياري: أوفيس، وورد، إكسل… ودرجة لكل واحدة)</span>
                <SkillCards
                    items={profile.computers}
                    onChange={(items) => set('computers', items)}
                    suggestions={['أوفيس', 'وورد', 'إكسل', 'بوربوينت', 'إنترنت', 'أوتوكاد']}
                    addLabel="أضف مهارة كمبيوتر"
                />
            </div>
            <div className="sj-field" data-field="licenses">
                <span className="file-label">رخصة القيادة (علّم على اللي معاك)</span>
                <LicenseChips value={profile.licenses} onChange={(next) => set('licenses', next)} />
            </div>
            <FileButton variant="primary" onClick={() => { void submit(); }}>سجّل بياناتي</FileButton>
            {saved.ready && saved.message ? <Caption>{saved.message}</Caption> : null}
            </div>
        </Group>
    );
}
