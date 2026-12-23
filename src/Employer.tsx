import React, { useState } from 'react';
import { Callout, Caption, ChoiceRow, FileButton, Group, Text, TextField } from './kit';
import { AREA_LIST, FIELD_LIST, SALARY_BANDS } from './jobs';
import { postToInbox, stampRef } from './send';
import { employerByPhone, saveEmployerJob, serviceUnavailable, SERVICE_DOWN_NOTE, EmployerJob } from './lookup';
import { clean, phoneDigits } from './store';

// قسم الشركات: الشركة بتنشر وظيفتها مجانًا من هنا، والإعلان بيتراجع قبل النشر.
// المتقدمين على الوظيفة بياناتهم بتوصل لإدارة التطبيق، وبتتبعت للشركة على إيميلها.
// مفيش رسوم ومفيش عمولة على التعيين.

type Form = {
    company: string;
    publisher: string;
    phone: string;
    email: string;
    title: string;
    category: string;
    area: string;
    salary: string;
    req: string;
    method: string;
    methodValue: string;
};

const METHODS = ['إيميل الشركة', 'تليفون الشركة'];

const emptyForm: Form = {
    company: '',
    publisher: '',
    phone: '',
    email: '',
    title: '',
    category: FIELD_LIST[0],
    area: AREA_LIST[0],
    salary: '',
    req: '',
    method: METHODS[0],
    methodValue: '',
};

function stamp(at: Date) {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

function missing(form: Form) {
    const gaps: string[] = [];
    if (!clean(form.company)) gaps.push('اسم الشركة');
    if (phoneDigits(form.phone).length < 10) gaps.push('رقم موبايل صح');
    if (!clean(form.title)) gaps.push('اسم الوظيفة');
    if (!form.category) gaps.push('المجال');
    if (!form.area) gaps.push('المنطقة');
    return gaps;
}

export function Employer() {
    const [form, setForm] = useState<Form>(emptyForm);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState('');
    const [asked, setAsked] = useState({ company: '', title: '', email: '' });
    // شاشة الشركة: بنفتحها بموبايل صاحب الشركة، وبنعرض وظايفه والمتقدمين على كل واحدة.
    const [companyPhone, setCompanyPhone] = useState('');
    const [companyJobs, setCompanyJobs] = useState<EmployerJob[]>([]);
    const [companyBusy, setCompanyBusy] = useState(false);
    const [companyNote, setCompanyNote] = useState('');
    const [askedDone, setAskedDone] = useState('');
    const [askedBusy, setAskedBusy] = useState(false);

    function set<K extends keyof Form>(key: K, value: Form[K]) {
        setForm((current) => ({ ...current, [key]: value }));
    }

    async function submit() {
        const gaps = missing(form);
        if (gaps.length > 0) {
            setDone('');
            setError(`ناقص: ${gaps.join('، ')}.`);
            return;
        }
        setError('');
        setBusy(true);
        const at = new Date();
        const ref = stampRef('RZ-EMP', phoneDigits(form.phone), at);
        // الوظيفة بتتحفظ في الشيت مربوط بموبايل صاحب الشركة، وبتوصل للإدارة كإيميل كمان.
        const sheetSaved = await saveEmployerJob({
            ref,
            company: clean(form.company),
            contact: clean(form.publisher),
            phone: phoneDigits(form.phone),
            email: clean(form.email),
            title: clean(form.title),
            place: form.area,
            salary: clean(form.salary),
            req: [clean(form.req), `طريقة التقديم: ${form.method}${clean(form.methodValue) ? ` — ${clean(form.methodValue)}` : ''}`]
                .filter(Boolean)
                .join('\n'),
            apply: `${form.method}${clean(form.methodValue) ? ` — ${clean(form.methodValue)}` : ''}`,
            date: stamp(at),
        });
        const result = await postToInbox(
            {
                'المرجع': ref,
                'نوع الطلب': 'وظيفة جديدة من شركة',
                'اسم الشركة': clean(form.company),
                'ناشر الوظيفة': clean(form.publisher) || 'غير مذكور',
                'الموبايل أو الواتساب': phoneDigits(form.phone),
                'الإيميل': clean(form.email) || 'غير مذكور',
                'الوظيفة': clean(form.title),
                'المجال': form.category,
                'المنطقة': form.area,
                'الراتب': clean(form.salary) || 'غير مذكور',
                'الشروط': clean(form.req) || 'غير مذكور',
                'طريقة التقديم': `${form.method}${clean(form.methodValue) ? ` — ${clean(form.methodValue)}` : ''}`,
                'التاريخ': stamp(at),
            },
            `وظيفة جديدة من شركة — ${clean(form.company)} — ${clean(form.title)}`,
            clean(form.email) || undefined,
        );
        setBusy(false);
        if (result.ok && sheetSaved.ok) {
            setDone('وصلتنا. هنراجع الإعلان، ولو محتاجين أي توضيح هنكلمك على الرقم اللي كتبته. بعد ما ينشر، تقدر تفتح «وظايفي والمتقدمين» بنفس الرقم وتشوف كل واحد قدّم.');
            setForm(emptyForm);
            setCompanyPhone(phoneDigits(form.phone));
        } else {
            setError(serviceUnavailable() ? SERVICE_DOWN_NOTE : result.message || 'الإرسال مامشيش. جرّب تاني بعد شوية.');
        }
    }

    async function openCompany() {
        const digits = phoneDigits(companyPhone);
        if (digits.length < 10) {
            setCompanyNote('اكتب رقم الموبايل اللي نشرت بيه.');
            setCompanyJobs([]);
            return;
        }
        setCompanyBusy(true);
        setCompanyNote('');
        const result = await employerByPhone(digits);
        setCompanyBusy(false);
        setCompanyJobs(result.jobs);
        setCompanyNote(
            result.ok
                ? result.jobs.length === 0
                    ? 'مفيش وظايف منشورة بالرقم ده لسه.'
                    : ''
                : result.message || 'معرفناش نجيب الوظايف دلوقتي. جرّب تاني بعد شوية.',
        );
    }

    async function askApplicants() {
        if (!clean(asked.company) || !clean(asked.title) || !clean(asked.email).includes('@')) {
            setAskedDone('اكتب اسم الشركة واسم الوظيفة والإيميل.');
            return;
        }
        setAskedBusy(true);
        const at = new Date();
        const result = await postToInbox(
            {
                'المرجع': stampRef('RZ-LIST', phoneDigits(asked.email) || 'X', at),
                'نوع الطلب': 'قائمة متقدمين',
                'اسم الشركة': clean(asked.company),
                'الوظيفة': clean(asked.title),
                'إيميل المسؤول': clean(asked.email),
                'التاريخ': stamp(at),
            },
            `طلب قائمة متقدمين — ${clean(asked.company)} — ${clean(asked.title)}`,
            clean(asked.email),
        );
        setAskedBusy(false);
        setAskedDone(result.ok ? 'وصلنا الطلب. قائمة المتقدمين هتوصلك على الإيميل ده.' : (result.message || 'الإرسال مامشيش. جرّب تاني بعد شوية.'));
    }

    return (
        <>
            <Group label="للشركات" heading>
                <Callout title="انشر وظيفتك مجانًا" tone="note">
                    وظيفتك توصل لكل اللي بيدوّر على شغل في السويس والمنطقة. مفيش رسوم على الشركات، ومفيش عمولة على التعيين. اكتب بيانات الوظيفة هنا، وإحنا نراجعها وننشرها.
                </Callout>
            </Group>

            <Group label="بيانات الوظيفة" heading>
                <div className="sj-form">
                    <TextField label="اسم الشركة (مطلوب)" value={form.company} onChange={(value) => set('company', value)} />
                    <TextField label="ناشر الوظيفة (اختياري)" value={form.publisher} onChange={(value) => set('publisher', value)} />
                    <div className="sj-field">
                        <TextField label="رقم الموبايل أو واتساب (مطلوب)" value={form.phone} onChange={(value) => set('phone', value)} />
                        <Caption>الرقم ده بيخصك إنت: بيه تفتح وظايفك والمتقدمين، ومش بيظهر للناس.</Caption>
                    </div>
                    <TextField label="الإيميل (اختياري)" value={form.email} onChange={(value) => set('email', value)} />
                    <div className="sj-field">
                        <div className="sj-two">
                            <TextField label="الوظيفة (مطلوب)" value={form.title} onChange={(value) => set('title', value)} placeholder="مثال: محاسب" />
                            <div className="sj-select-inline">
                                <label className="file-label" htmlFor="emp-field">المجال (اختيار من القايمة)</label>
                                <div className="sj-select-wrap">
                                    <select id="emp-field" value={form.category} onChange={(event) => set('category', event.target.value)}>
                                        {FIELD_LIST.map((item) => <option key={item} value={item}>{item}</option>)}
                                    </select>
                                    <span className="sj-select-caret" aria-hidden="true">▾</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="sj-field">
                        <ChoiceRow label="المنطقة (مطلوب)" options={AREA_LIST.map((value) => ({ value, label: value }))} value={form.area} onChange={(value) => set('area', value)} />
                    </div>
                    <div className="file-field">
                        <label className="file-label" htmlFor="emp-salary">الراتب (اختياري)</label>
                        <select id="emp-salary" value={form.salary} onChange={(event) => set('salary', event.target.value)}>
                            <option value="">غير محدد</option>
                            {SALARY_BANDS.map((item) => <option key={item} value={item}>{item} جنيه</option>)}
                        </select>
                    </div>
                    <TextField label="الشروط والمتطلبات (اختياري)" value={form.req} onChange={(value) => set('req', value)} />
                    <ChoiceRow label="طريقة التقديم (اختياري)" options={METHODS.map((value) => ({ value, label: value }))} value={form.method} onChange={(value) => set('method', value)} />
                    <TextField
                        label={form.method === METHODS[0] ? 'إيميل التقديم (اختياري)' : 'رقم التقديم (اختياري)'}
                        value={form.methodValue}
                        onChange={(value) => set('methodValue', value)}
                    />
                    <FileButton variant="primary" onClick={() => { void submit(); }}>{busy ? 'بنبعت…' : 'ابعت الوظيفة'}</FileButton>
                    {error ? <Caption>{error}</Caption> : null}
                    {done ? (
                        <Callout title="الوظيفة وصلت" tone="note">
                            {done}
                        </Callout>
                    ) : null}
                </div>
            </Group>

            <Group label="وظايفي والمتقدمين" heading>
                <Callout title="افتح وظايفك برقمك" tone="note">
                    اكتب نفس الرقم اللي نشرت بيه، وهتشوف وظايفك وكل واحد قدّم على كل وظيفة، وعددهم.
                </Callout>
                <div className="sj-form">
                    <TextField label="رقم الموبايل أو الواتساب" value={companyPhone} onChange={setCompanyPhone} />
                    <FileButton variant="secondary" onClick={() => { void openCompany(); }}>{companyBusy ? 'بندوّر…' : 'شوف وظايفي والمتقدمين'}</FileButton>
                    {companyNote ? <Caption>{companyNote}</Caption> : null}
                </div>
                {companyJobs.length > 0 ? (
                    <div className="sj-list">
                        {companyJobs.map((job) => (
                            <article key={job.ref || `${job.title}-${job.date}`} className="sj-card emp-job">
                                <h3 className="sj-title">{job.title}</h3>
                                <p className="sj-company">{job.company}</p>
                                <p className="sj-meta">عدد المتقدمين: <b>{job.applicants.length}</b></p>
                                {job.applicants.length === 0 ? (
                                    <p className="sj-meta">لسه محدش قدّم على الوظيفة دي.</p>
                                ) : (
                                    <ul className="emp-people">
                                        {job.applicants.map((person, index) => (
                                            <li key={`${person.phone}-${index}`}>
                                                <span>{person.name || 'بدون اسم'}</span>
                                                <a href={`tel:${person.phone}`} dir="ltr">{person.phone}</a>
                                                <span className="emp-status">{person.status}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </article>
                        ))}
                    </div>
                ) : null}
            </Group>

            <Group label="قبل ما تنشر" heading>
                <Callout title="بنراجع كل إعلان" tone="warning">
                    الإعلان اللي من غير اسم شركة، أو من غير شروط، أو من غير طريقة تقديم، مش بينشر. لو محتاجين توضيح بنكلمك على رقمك قبل النشر.
                </Callout>
                <Text>النشر مجاني في النسخة دي. لو حبيت تظهر باسم شركتك في مكان مميز، قوللنا.</Text>
            </Group>
        </>
    );
}
