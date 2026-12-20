import React, { useState } from 'react';
import { Callout, ChoiceRow, CopyButton, FileButton, Group, Paragraph, TextField } from './kit';
import { seekers } from './seekers';
import { newCode, normalizeCode } from './code';
import { useLocalState } from './kit';
import { postToInbox } from './send';
import { AREA_LIST } from './jobs';
import { clean, experienceOptions, foldArabic, phoneDigits, qualifications, toEnglishDigits, useProfile } from './store';
import { LicenseChips, NumberStepper, SkillCards, YearStepper } from './Register';
import { FIELD_LIST, SALARY_BANDS, salaryFloor, getJobs, Job } from './jobs';

// القسم التاني: «شغلني». الشخص بيكتب تخصصه وسنين خبرته ومكانه ورقمه،
// وبياخد كود يشيل بيه إعلانه في أي وقت. الرقم مش ظاهر في القايمة، بيتفتح بالضغط.
const AREAS: string[] = [...AREA_LIST];

type Mode = 'list' | 'form' | 'done' | 'remove' | 'removed';

// الكارت بشكل سيرة ذاتية مختصرة: الاسم، الشغل اللي بيعمله، الخبرة، الراتب المطلوب،
// والمكان. بيتنسخ كنص جاهز يتبعت لشركة على واتساب أو إيميل.
function seekerCvText(item: { name: string; specialty: string; years: string; salary?: string; area: string; phone: string }) {
    const lines = [
        item.name,
        `الشغل: ${item.specialty}`,
        item.years ? `سنين الخبرة: ${item.years}` : '',
        item.salary ? `الراتب المطلوب: ${item.salary} جنيه` : '',
        `السكن: ${item.area}`,
        `الموبايل: ${item.phone}`,
    ].filter(Boolean);
    return lines.join('\n');
}

function SeekerCard({ name, specialty, years, salary, area, phone }: { name: string; specialty: string; years: string; salary?: string; area: string; phone: string }) {
    const [shown, setShown] = useState(false);
    return (
        <article className="sk-card sk-cv">
            <header className="sk-cv-head">
                <h3 className="sk-cv-name">{name}</h3>
                <p className="sk-cv-role">{specialty}</p>
            </header>
            <dl className="sk-cv-facts">
                <div>
                    <dt>سنين الخبرة</dt>
                    <dd>{years ? `${years} سنة` : 'غير مذكور'}</dd>
                </div>
                <div>
                    <dt>الراتب المطلوب</dt>
                    <dd>{salary ? `${salary} جنيه` : 'غير مذكور'}</dd>
                </div>
                <div>
                    <dt>السكن</dt>
                    <dd>{area}</dd>
                </div>
            </dl>
            {shown ? (
                <a className="sk-phone" href={`tel:${phone}`} dir="ltr">
                    {phone}
                </a>
            ) : (
                <FileButton variant="secondary" compact onClick={() => setShown(true)}>
                    اعرض الرقم
                </FileButton>
            )}
            <CopyButton text={seekerCvText({ name, specialty, years, salary, area, phone })} label="انسخ السيرة" />
        </article>
    );
}


// وظايف تناسب الشخص اللي في «شغلني»: بنطابق الشغل اللي بيعمله مع عنوان الوظيفة
// ومجالها وشروطها، وبعدين بنشوف الراتب المطلوب قصاد الراتب المعلن.
function salaryTop(value: string) {
    const numbers = String(value || '').match(/[0-9][0-9,]{2,}/g);
    if (!numbers) return 0;
    const parsed = numbers.map((item) => Number(item.replace(/,/g, ''))).filter((item) => item > 0);
    return parsed.length > 0 ? Math.max(...parsed) : 0;
}

function fittingJobs(skill: string, salary: string, limit = 4): Job[] {
    const terms = foldArabic(skill).split(' ').filter(Boolean);
    if (terms.length === 0) return [];
    const needed = salaryFloor(salary);
    const scored = getJobs()
        .filter((job) => job.status !== 'closed')
        .map((job) => {
            const hay = foldArabic([job.title, job.category, job.req, job.salary].join(' '));
            const hits = terms.filter((term) => hay.includes(term)).length;
            const top = salaryTop(job.salary);
            const salaryOk = needed === 0 || !job.salaryKnown || top >= needed;
            return { job, score: hits * 10 + (salaryOk ? 3 : 0) + (job.salaryKnown && needed && top >= needed ? 2 : 0), salaryOk, hits };
        })
        .filter((item) => item.hits > 0 && item.salaryOk)
        .sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((item) => item.job);
}

export function Seekers() {
    const [mode, setMode] = useState<Mode>('list');
    // بيانات الشخص بقت من نفس السجل اللي في «بياناتي»، فالتسجيل والتقديم من هنا.
    const [profile, setProfile] = useProfile();
    const set = <K extends keyof typeof profile>(key: K, value: (typeof profile)[K]) => setProfile({ ...profile, [key]: value });
    const name = profile.name;
    const phone = profile.phone;
    const specialty = profile.specialty || FIELD_LIST[0];
    const years = profile.years;
    const salary = profile.salary || SALARY_BANDS[1];
    const area = profile.area || AREAS[0];
    const [code, setCode] = useState('');
    // كود القسم ده مش كود التقديم: مفتاح لوحده عشان الاتنين مايتلخبطوش.
    const [storedCode, setStoredCode] = useLocalState<string>('rezq.seekcode.v1', '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [issued, setIssued] = useState('');
    const [fits, setFits] = useState<Job[]>([]);

    React.useEffect(() => {
        setFits(fittingJobs(specialty, salary));
    }, [specialty, salary]);

    function reset() {
        setError('');
        setBusy(false);
    }

    async function submit() {
        const cleanName = clean(name);
        const cleanSpecialty = clean(specialty);
        const cleanYears = toEnglishDigits(clean(years)).replace(/[^0-9]/g, '');
        const cleanSalary = toEnglishDigits(clean(salary)).replace(/[^0-9]/g, '');
        const digits = phoneDigits(phone);
        if (cleanName.length < 3) return setError('اكتب اسمك.');
        if (cleanSpecialty.length < 2) return setError('اكتب تخصصك.');
        if (digits.length < 10) return setError('رقم الموبايل ناقص.');
        const made = newCode();
        setBusy(true);
        setError('');
        const at = new Date();
        const result = await postToInbox(
            {
                'الطلب': 'شغلني — إعلان جديد',
                'الاسم': cleanName,
                'التخصص': cleanSpecialty,
                'سنين الخبرة': cleanYears || 'غير مذكور',
                'الراتب المطلوب': salary || 'غير مذكور',
                'المنطقة': area,
                'الموبايل': digits,
                'الكود': made,
                'التاريخ': `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')} ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`,
            },
            `شغلني — ${made}`,
        );
        setBusy(false);
        if (!result.ok) {
            setError('الإرسال ماحصلش. جرّب تاني.');
            return;
        }
        setIssued(made);
        setStoredCode(made);
        setMode('done');
    }

    async function remove() {
        const wanted = normalizeCode(code);
        const hit = seekers.find((item) => normalizeCode(item.code) === wanted);
        if (!wanted) return setError('اكتب الكود.');
        if (!hit) return setError('مفيش إعلان بالكود ده.');
        setBusy(true);
        setError('');
        const result = await postToInbox(
            {
                'الطلب': 'شغلني — شيل الإعلان',
                'الكود': wanted,
                'الاسم': hit.name,
                'التخصص': hit.specialty,
            },
            `شيل إعلان — ${wanted}`,
        );
        setBusy(false);
        if (!result.ok) {
            setError('الإرسال ماحصلش. جرّب تاني.');
            return;
        }
        setMode('removed');
    }

    if (mode === 'form') {
        return (
            <Group label="شغلني" heading>
                <Paragraph>اكتب بياناتك مرة واحدة بشكل سيرة ذاتية، وهنعرضك على الشركات وترشّح لك وظايف على قد شغلك وراتبك.</Paragraph>
                <div className="sj-form">
                    <div className="sj-field">
                        <label className="file-label" htmlFor="sk-name">الاسم</label>
                        <input id="sk-name" value={name} onChange={(event) => set('name', event.target.value)} autoComplete="name" />
                    </div>
                    <div className="sj-field">
                        <label className="file-label" htmlFor="sk-phone">رقم الموبايل</label>
                        <input id="sk-phone" value={phone} onChange={(event) => set('phone', event.target.value)} inputMode="tel" placeholder="01xxxxxxxxx" dir="ltr" />
                    </div>
                    <div className="sj-field">
                        <ChoiceRow label="المؤهل" options={qualifications.map((value) => ({ value, label: value }))} value={profile.qualification} onChange={(value) => set('qualification', value)} twoColumns />
                    </div>
                    <div className="sj-field">
                        <ChoiceRow label="الخبرة" options={experienceOptions.map((value) => ({ value, label: value }))} value={profile.experience} onChange={(value) => set('experience', value)} />
                    </div>
                    {profile.experience === 'عندي خبرة' ? (
                        <div className="sj-field">
                            <span className="file-label">سنين الخبرة</span>
                            <NumberStepper value={years} onChange={(value) => set('years', value)} />
                        </div>
                    ) : null}
                    <div className="sj-field">
                        <label className="file-label" htmlFor="sk-roles">الخبرة العملية (اكتبها بالتفصيل)</label>
                        <textarea id="sk-roles" className="sj-textarea" rows={4} value={profile.roles} onChange={(event) => set('roles', event.target.value)} placeholder="مثال: فني كهرباء في شركة النيل من 2019 لـ 2023" />
                        <div className="sj-years">
                            <YearStepper label="من سنة" value={profile.expFrom} onChange={(value) => set('expFrom', value)} />
                            <YearStepper label="لسنة" value={profile.expTo} onChange={(value) => set('expTo', value)} />
                        </div>
                    </div>
                    <div className="sj-field">
                        <ChoiceRow label="المجال" options={FIELD_LIST.map((value) => ({ value, label: value }))} value={specialty} onChange={(value) => set('specialty', value)} twoColumns />
                    </div>
                    <div className="sj-field">
                        <span className="file-label">المهارات (اكتب المهارة واختار درجتها)</span>
                        <SkillCards items={profile.skillList} onChange={(items) => set('skillList', items)} suggestions={['انجليزي', 'عربي', 'قيادة', 'تواصل', 'عمل جماعي']} addLabel="أضف مهارة" />
                    </div>
                    <div className="sj-field">
                        <span className="file-label">الكمبيوتر</span>
                        <SkillCards items={profile.computers} onChange={(items) => set('computers', items)} suggestions={['أوفيس', 'وورد', 'إكسل', 'بوربوينت']} addLabel="أضف مهارة كمبيوتر" />
                    </div>
                    <div className="sj-field">
                        <span className="file-label">رخصة القيادة (علّم على اللي معاك)</span>
                        <LicenseChips value={profile.licenses} onChange={(next) => set('licenses', next)} />
                    </div>
                    <div className="sj-field">
                        <ChoiceRow label="السكن" options={AREAS.map((value) => ({ value, label: value }))} value={area} onChange={(value) => set('area', value)} twoColumns />
                    </div>
                    <div className="sj-field">
                        <label className="file-label" htmlFor="sk-salary">الراتب</label>
                        <select id="sk-salary" value={salary} onChange={(event) => set('salary', event.target.value)}>
                            {SALARY_BANDS.map((item) => <option key={item} value={item}>{item} جنيه</option>)}
                        </select>
                    </div>
                    {fits.length > 0 ? (
                        <div className="sk-fit">
                            <p className="sk-fit-title">وظايف تناسبك دلوقتي</p>
                            <ul>
                                {fits.map((job) => (
                                    <li key={job.id}>
                                        <b>{job.title}</b>
                                        <span>{job.company}</span>
                                        <span>{job.salaryKnown ? job.salary : 'الراتب غير مذكور'}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                    <Callout title="قبل ما تبعت" tone="warning">
                        <strong>رقمك هيظهر لأي حد يستخدم التطبيق.</strong> أي حد يقدر يشوف الرقم ويتصل بيك. لو مش عايز رقمك يبان كده، متبعتش.
                    </Callout>
                    {error ? <p className="sk-error">{error}</p> : null}
                    <FileButton variant="primary" disabled={busy} onClick={() => { void submit(); }}>
                        {busy ? 'بنبعت…' : 'انشر بياناتي'}
                    </FileButton>
                    <FileButton variant="secondary" onClick={() => { reset(); setMode('list'); }}>
                        رجوع
                    </FileButton>
                </div>
            </Group>
        );
    }

    if (mode === 'done') {
        return (
            <Group label="شغلني" heading>
                <Callout title="بياناتك وصلت" tone="note">
                    <p className="sk-code-line">
                        كودك: <b className="sk-code" dir="ltr">{issued}</b>
                    </p>
                    <p>الكود ده بيشيل إعلانك من القسم في أي وقت. احفظه.</p>
                </Callout>
                <CopyButton text={issued} label="انسخ الكود" />
                <Paragraph>بياناتك بتنزل في القسم بعد مراجعة قصيرة، وبالشكل اللي انت شفته في الاستمارة وبس.</Paragraph>
                {fits.length > 0 ? (
                    <div className="sk-fit">
                        <p className="sk-fit-title">وظايف تناسبك دلوقتي</p>
                        <ul>
                            {fits.map((job) => (
                                <li key={job.id}>
                                    <b>{job.title}</b>
                                    <span>{job.company}</span>
                                    <span>{job.salaryKnown ? job.salary : 'الراتب غير مذكور'}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
                <FileButton variant="secondary" onClick={() => { reset(); setMode('list'); }}>
                    رجوع للقسم
                </FileButton>
            </Group>
        );
    }

    if (mode === 'remove') {
        return (
            <Group label="شغلني" heading>
                <Paragraph>اكتب الكود اللي خدته وقت ما نشرت، وهنشيل إعلانك.</Paragraph>
                <div className="sj-form">
                    <TextField label="الكود" value={code} onChange={setCode} dir="ltr" placeholder="8 حروف وأرقام" />
                    {error ? <p className="sk-error">{error}</p> : null}
                    <FileButton variant="primary" disabled={busy} onClick={() => { void remove(); }}>
                        {busy ? 'بنبعت…' : 'شيل إعلاني'}
                    </FileButton>
                    <FileButton variant="secondary" onClick={() => { setError(''); setMode('list'); }}>
                        رجوع
                    </FileButton>
                </div>
            </Group>
        );
    }

    if (mode === 'removed') {
        return (
            <Group label="شغلني" heading>
                <Callout title="طلب الشيل وصل" tone="note">
                    <p>إعلانك بيتشال من القسم في أقرب مراجعة، والكود بيفضل شغال لو حبيت تنشر تاني.</p>
                </Callout>
                <FileButton variant="secondary" onClick={() => { setCode(''); setMode('list'); }}>
                    رجوع للقسم
                </FileButton>
            </Group>
        );
    }

    return (
        <Group label="شغلني" heading>
            <Paragraph>
                ناس في السويس بتدوّر على شغل، وكل واحد كاتب تخصصه ومكانه. لو عندك فرصة، اتواصل معاه على رقمه.
            </Paragraph>
            {storedCode ? <p className="sk-own">كودك {storedCode} — بيه تشيل إعلانك.</p> : null}
            <div className="sj-actions sk-top">
                <FileButton variant="primary" compact onClick={() => { reset(); setMode('form'); }}>
                    اعرض نفسك
                </FileButton>
                <FileButton variant="secondary" compact onClick={() => { setError(''); setMode('remove'); }}>
                    اشيل إعلاني
                </FileButton>
            </div>
            {seekers.length === 0 ? (
                <Callout title="مفيش حد ناشر نفسه لسه" tone="note">
                    <p>أول ما حد يبعت بياناته، هتلاقيها هنا بالتخصص والمكان، ورقمه بيتفتح بالضغط.</p>
                </Callout>
            ) : (
                <div className="sk-list">
                    {seekers.map((item) => (
                        <SeekerCard key={item.id} name={item.name} specialty={item.specialty} years={item.years} salary={item.salary} area={item.area} phone={item.phone} />
                    ))}
                </div>
            )}
        </Group>
    );
}
