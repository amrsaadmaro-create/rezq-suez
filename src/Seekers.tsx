import React, { useState } from 'react';
import { Callout, CopyButton, FileButton, Group, Paragraph, TextField } from './kit';
import { seekers } from './seekers';
import { newCode, normalizeCode } from './code';
import { useLocalState } from './kit';
import { postToInbox } from './send';
import { AREA_LIST } from './jobs';
import { clean, phoneDigits, toEnglishDigits } from './store';

// القسم التاني: «بيدوّر على شغل». الشخص بيكتب تخصصه وسنين خبرته ومكانه ورقمه،
// وبياخد كود يشيل بيه إعلانه في أي وقت. الرقم مش ظاهر في القايمة، بيتفتح بالضغط.
const AREAS: string[] = [...AREA_LIST];

type Mode = 'list' | 'form' | 'done' | 'remove' | 'removed';

function SeekerCard({ name, specialty, years, area, phone }: { name: string; specialty: string; years: string; area: string; phone: string }) {
    const [shown, setShown] = useState(false);
    return (
        <article className="sk-card">
            <h3 className="sk-spec">{specialty}</h3>
            <p className="sk-meta">
                {area}
                {years ? ` · خبرة ${years}` : ''}
            </p>
            <p className="sk-name">{name}</p>
            {shown ? (
                <a className="sk-phone" href={`tel:${phone}`} dir="ltr">
                    {phone}
                </a>
            ) : (
                <FileButton variant="secondary" compact onClick={() => setShown(true)}>
                    اعرض الرقم
                </FileButton>
            )}
        </article>
    );
}

export function Seekers() {
    const [mode, setMode] = useState<Mode>('list');
    const [name, setName] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [years, setYears] = useState('');
    const [area, setArea] = useState(AREAS[0]);
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    // كود القسم ده مش كود التقديم: مفتاح لوحده عشان الاتنين مايتلخبطوش.
    const [storedCode, setStoredCode] = useLocalState<string>('rezq.seekcode.v1', '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [issued, setIssued] = useState('');

    function reset() {
        setName('');
        setSpecialty('');
        setYears('');
        setPhone('');
        setError('');
        setBusy(false);
    }

    async function submit() {
        const cleanName = clean(name);
        const cleanSpecialty = clean(specialty);
        const cleanYears = toEnglishDigits(clean(years)).replace(/[^0-9]/g, '');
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
                'الطلب': 'بيدوّر على شغل — إعلان جديد',
                'الاسم': cleanName,
                'التخصص': cleanSpecialty,
                'سنين الخبرة': cleanYears || 'غير مذكور',
                'المنطقة': area,
                'الموبايل': digits,
                'الكود': made,
                'التاريخ': `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')} ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`,
            },
            `بيدوّر على شغل — ${made}`,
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
                'الطلب': 'بيدوّر على شغل — شيل الإعلان',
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
            <Group label="بيدوّر على شغل" heading>
                <Paragraph>اكتب اللي محتاجه اللي عنده فرصة يشوفه: تخصصك، خبرتك، مكانك، ورقمك.</Paragraph>
                <div className="sj-form">
                    <TextField label="الاسم" value={name} onChange={setName} autoComplete="name" />
                    <TextField label="التخصص" value={specialty} onChange={setSpecialty} placeholder="مثال: محاسب، ويتر، فني تكييف" />
                    <TextField label="سنين الخبرة" value={years} onChange={setYears} inputMode="numeric" placeholder="مثال: 3" />
                    <div className="file-field">
                        <label className="file-label" htmlFor="sk-area">المنطقة</label>
                        <select id="sk-area" value={area} onChange={(event) => setArea(event.target.value)}>
                            {AREAS.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                    <TextField label="رقم الموبايل" value={phone} onChange={setPhone} inputMode="tel" placeholder="01xxxxxxxxx" />
                    <Callout title="قبل ما تبعت" tone="warning">
                        <strong>رقمك هيظهر لأي حد يستخدم التطبيق.</strong> أي حد يقدر يشوف الرقم ويتصل بيك، حتى اللي مش من السويس. لو مش عايز رقمك يبان كده، متبعتش.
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
            <Group label="بيدوّر على شغل" heading>
                <Callout title="بياناتك وصلت" tone="note">
                    <p className="sk-code-line">
                        كودك: <b className="sk-code" dir="ltr">{issued}</b>
                    </p>
                    <p>الكود ده بيشيل إعلانك من القسم في أي وقت. احفظه.</p>
                </Callout>
                <CopyButton text={issued} label="انسخ الكود" />
                <Paragraph>بياناتك بتنزل في القسم بعد مراجعة قصيرة، وبالشكل اللي انت شفته في الاستمارة وبس.</Paragraph>
                <FileButton variant="secondary" onClick={() => { reset(); setMode('list'); }}>
                    رجوع للقسم
                </FileButton>
            </Group>
        );
    }

    if (mode === 'remove') {
        return (
            <Group label="بيدوّر على شغل" heading>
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
            <Group label="بيدوّر على شغل" heading>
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
        <Group label="بيدوّر على شغل" heading>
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
                        <SeekerCard key={item.id} name={item.name} specialty={item.specialty} years={item.years} area={item.area} phone={item.phone} />
                    ))}
                </div>
            )}
        </Group>
    );
}
