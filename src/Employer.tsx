import React, { useState } from 'react';
import { Callout, Caption, ChoiceRow, FileButton, Group, Text, TextField } from './kit';
import { AREA_LIST } from './jobs';
import { postToInbox, stampRef } from './send';
import { clean, phoneDigits } from './store';

// قسم الشركات: الشركة بتنشر وظيفتها مجانًا من هنا، والإعلان بيتراجع قبل النشر.
// المتقدمين على الوظيفة بياناتهم بتوصل لإدارة التطبيق، وبتتبعت للشركة على إيميلها.
// مفيش رسوم ومفيش عمولة على التعيين.

const METHODS = ['إيميل الشركة', 'تليفون الشركة'];

type Form = {
    company: string;
    contact: string;
    phone: string;
    email: string;
    title: string;
    area: string;
    salary: string;
    req: string;
    openings: string;
    method: string;
    methodValue: string;
};

const emptyForm: Form = {
    company: '',
    contact: '',
    phone: '',
    email: '',
    title: '',
    area: '',
    salary: '',
    req: '',
    openings: '',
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
    if (!clean(form.contact)) gaps.push('اسم المسؤول');
    if (phoneDigits(form.phone).length < 10) gaps.push('رقم موبايل صح للمسؤول');
    if (!clean(form.email) || !clean(form.email).includes('@')) gaps.push('إيميل المسؤول');
    if (!clean(form.title)) gaps.push('اسم الوظيفة');
    if (!form.area) gaps.push('المنطقة');
    if (!clean(form.req)) gaps.push('الشروط والمتطلبات');
    if (!clean(form.methodValue)) gaps.push(form.method === METHODS[0] ? 'إيميل التقديم' : 'رقم التقديم');
    return gaps;
}

export function Employer() {
    const [form, setForm] = useState<Form>(emptyForm);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState('');
    const [asked, setAsked] = useState({ company: '', title: '', email: '' });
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
        const result = await postToInbox(
            {
                'المرجع': ref,
                'نوع الطلب': 'وظيفة جديدة من شركة',
                'اسم الشركة': clean(form.company),
                'المسؤول': clean(form.contact),
                'موبايل المسؤول': phoneDigits(form.phone),
                'إيميل المسؤول': clean(form.email),
                'الوظيفة': clean(form.title),
                'المنطقة': form.area,
                'الراتب': clean(form.salary) || 'غير مذكور',
                'الشروط والمتطلبات': clean(form.req),
                'العدد المطلوب': clean(form.openings) || 'غير مذكور',
                'طريقة التقديم': form.method,
                'بيانات التقديم': clean(form.methodValue),
                'التاريخ': stamp(at),
            },
            `وظيفة جديدة من شركة — ${clean(form.company)} — ${clean(form.title)}`,
            clean(form.email),
        );
        setBusy(false);
        if (result.ok) {
            setDone('وصلتنا. هنراجع الإعلان، ولو محتاجين أي توضيح هنكلمك على الرقم اللي كتبته. بعد ما ينشر، كل واحد يقدّم عليه بياناته تروحلك على إيميلك.');
            setForm(emptyForm);
        } else {
            setError(result.message || 'الإرسال مامشيش. جرّب تاني بعد شوية.');
        }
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
                    <TextField label="اسم المسؤول عن التوظيف (مطلوب)" value={form.contact} onChange={(value) => set('contact', value)} />
                    <div className="sj-field">
                        <TextField label="رقم موبايل أو واتساب المسؤول (مطلوب)" value={form.phone} onChange={(value) => set('phone', value)} />
                        <Caption>الرقم ده مش بيظهر للناس، بنكلمك عليه بس.</Caption>
                    </div>
                    <TextField label="إيميل المسؤول (مطلوب)" value={form.email} onChange={(value) => set('email', value)} />
                    <TextField label="اسم الوظيفة (مطلوب)" value={form.title} onChange={(value) => set('title', value)} />
                    <div className="sj-field">
                        <ChoiceRow label="المنطقة (مطلوب)" options={AREA_LIST.map((value) => ({ value, label: value }))} value={form.area} onChange={(value) => set('area', value)} />
                        <Caption>الوظيفة بتتحط في فلتر المنطقة اللي تختارها.</Caption>
                    </div>
                    <div className="sj-field">
                        <TextField label="الراتب (اختياري)" value={form.salary} onChange={(value) => set('salary', value)} />
                        <Caption>لو كتبت رقم، بينشر مع الوظيفة. لو سيبته فاضي، بنكتب «غير مذكور».</Caption>
                    </div>
                    <TextField label="الشروط والمتطلبات (مطلوب)" value={form.req} onChange={(value) => set('req', value)} />
                    <TextField label="العدد المطلوب (اختياري)" value={form.openings} onChange={(value) => set('openings', value)} />
                    <ChoiceRow label="التقديم يكون على إيه (مطلوب)" options={METHODS.map((value) => ({ value, label: value }))} value={form.method} onChange={(value) => set('method', value)} />
                    <TextField
                        label={form.method === METHODS[0] ? 'إيميل التقديم (مطلوب)' : 'رقم التقديم (مطلوب)'}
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

            <Group label="المتقدمين" heading>
                <Callout title="المتقدمين بيوصلوك على إيميلك" tone="note">
                    كل واحد يقدّم على وظيفتك من التطبيق بيوافق صراحة إن بياناته تروح لك، وإحنا بنبعتلك على إيميلك قائمة باللي وافقوا بس — الاسم والرقم والمؤهل والسكن والخبرة — وتقدر تكلم كل واحد على طول. اللي مش موافق بياناته مبتطلعلكش.
                </Callout>
                <div className="sj-form">
                    <TextField label="اسم الشركة" value={asked.company} onChange={(value) => setAsked({ ...asked, company: value })} />
                    <TextField label="اسم الوظيفة" value={asked.title} onChange={(value) => setAsked({ ...asked, title: value })} />
                    <TextField label="الإيميل اللي تبعتها عليه" value={asked.email} onChange={(value) => setAsked({ ...asked, email: value })} />
                    <FileButton variant="secondary" onClick={() => { void askApplicants(); }}>{askedBusy ? 'بنبعت…' : 'ابعتلي قائمة المتقدمين'}</FileButton>
                    {askedDone ? <Caption>{askedDone}</Caption> : null}
                </div>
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
