// «شغلني»: كارت العامل بيتبني من بيانات التسجيل نفسها، مش استمارة تانية.
// النشر بيبعت بياناته للقسم بعد معاينة واضحة، والإعلان بيتشال بكوده.
import React, { useState } from 'react';
import { Callout, Caption, FileButton, Group, Paragraph } from './kit';
import { useLocalState } from './kit';
import { newCode, normalizeCode } from './code';
import { fetchSeekers, publishSeeker, removeSeeker, SeekerRow } from './lookup';
import { seekers, Seeker } from './seekers';
import { useFit } from './Fit';
import { cvText, Fit, yearsWord } from './fit';

function SeekerCard({ fit, revealPhone }: { fit: Fit; revealPhone: boolean }) {
    const [showPhone, setShowPhone] = useState(false);
    return (
        <article className="seeker-card">
            <h3 className="seeker-name">{fit.name || 'من غير اسم'}</h3>
            <p className="seeker-role">{fit.fields.join(' · ') || 'المهنة مش مكتوبة'}</p>
            <div className="seeker-facts">
                <span className="seeker-fact">{fit.edu || 'المؤهل مش مكتوب'}</span>
                <span className="seeker-fact">خبرة {fit.years ? yearsWord(Number(fit.years)) : 'مش مكتوبة'}</span>
                {fit.area ? <span className="seeker-fact">{fit.area}</span> : null}
            </div>
            {fit.phone ? (
                revealPhone || showPhone ? (
                    <p className="seeker-phone" dir="ltr">{fit.phone}</p>
                ) : (
                    <button type="button" className="seeker-reveal" onClick={() => setShowPhone(true)}>اطلب الرقم</button>
                )
            ) : null}
        </article>
    );
}

export function Seekers() {
    const [fit, setFit] = useFit();
    const [storedCode, setStoredCode] = useLocalState<string>('rezq.seekcode.v1', '');
    // إعلاناتي المنشورة محليًا: بتظهر في القايمة على طول، وبتتشال لما أشيلها.
    const [mine, setMine] = useLocalState<Seeker[]>('rezq.seeklist.v1', []);
    // القايمة بتيجي من الشيت (تاب «شغلني») عشان تبان لكل الناس، والمحلي احتياطي.
    const [list, setList] = useState<SeekerRow[]>([]);
    const [loaded, setLoaded] = useState(false);
    React.useEffect(() => {
        let alive = true;
        void fetchSeekers().then((rows) => {
            if (!alive) return;
            if (rows) setList(rows);
            setLoaded(true);
        });
        return () => {
            alive = false;
        };
    }, []);
    const [published, setPublished] = useLocalState<boolean>('rezq.seekpub.v1', false);
    const [preview, setPreview] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [note, setNote] = useState('');

    // القايمة اللي بتتعرض: الشيت + اللي منشور محليًا، من غير تكرار لنفس الكود.
    const fromSheet = list.map((row) => ({ id: row.code, name: row.name, specialty: row.role, years: row.years, area: row.area, phone: row.phone, code: row.code, at: row.at }));
    const allSeekers = [...fromSheet, ...mine, ...seekers].filter((item, index, arr) => arr.findIndex((other) => other.code === item.code) === index);

    const missing: string[] = [];
    if (!fit.name.trim()) missing.push('الاسم');
    if (!/^01\d{9}$/.test(fit.phone)) missing.push('الموبايل');
    if (!fit.edu) missing.push('المؤهل');
    if (fit.fields.length === 0) missing.push('المهنة');

    async function publish() {
        setBusy(true);
        setError('');
        const code = newCode();
        const at = new Date();
        const ok = await publishSeeker({
            code,
            name: fit.name,
            role: fit.fields.join('، '),
            edu: fit.edu,
            years: fit.years || 'غير مذكور',
            area: fit.area || 'غير مذكور',
            phone: fit.phone,
            at: at.toISOString(),
        });
        setBusy(false);
        if (!ok) {
            setError('الإرسال ماحصلش، جرّب تاني. إعلانك مش اتنشر.');
            return;
        }
        void fetchSeekers().then((rows) => { if (rows) setList(rows); });
        setStoredCode(code);
        setPublished(true);
        setPreview(false);
        setMine([
            ...mine,
            {
                id: code,
                name: fit.name,
                specialty: fit.fields.join('، '),
                years: fit.years,
                area: fit.area,
                phone: fit.phone,
                code,
                at: at.toISOString(),
            },
        ]);
        setNote('إعلانك اتنشر. احتفظ بالكود ده عشان تشيله في أي وقت.');
    }

    async function remove() {
        setBusy(true);
        setError('');
        const ok = await removeSeeker(normalizeCode(storedCode));
        setBusy(false);
        if (!ok) {
            setError('الإرسال ماحصلش، جرّب تاني. إعلانك لسه منشور.');
            return;
        }
        void fetchSeekers().then((rows) => { if (rows) setList(rows); });
        setPublished(false);
        setMine(mine.filter((item) => normalizeCode(item.code) !== normalizeCode(storedCode)));
        setStoredCode('');
        setNote('إعلانك اتشال.');
    }

    return (
        <>
            <Group label="شغلني" heading>
                <Paragraph>ده كارتك اللي المعلن هيشوفه. مبني على بياناتك المسجلة، وبتقدر تعدّلها في أي وقت.</Paragraph>

                {missing.length ? (
                    <button type="button" className="seeker-fix" onClick={() => setFit({ ...fit, done: false })}>
                        كمّل بياناتك: {missing.join('، ')}
                    </button>
                ) : null}

                <SeekerCard fit={fit} revealPhone={false} />

                {published ? (
                    <div className="seeker-published">
                        <p className="seeker-code">
                            كود إعلانك: <b dir="ltr">{storedCode}</b>
                        </p>
                        <FileButton variant="secondary" compact onClick={() => { void remove(); }} disabled={busy}>
                            اشيل إعلاني
                        </FileButton>
                    </div>
                ) : preview ? (
                    <div className="seeker-preview">
                        <Callout title="كده إعلانك هيظهر للناس" tone="warning">
                            رقم موبايلك هيظهر للمعلنين اللي بيدوروا على عمال. لو مش عايز رقمك يبان، مترضش.
                        </Callout>
                        <div className="sj-actions">
                            <FileButton variant="primary" compact onClick={() => { void publish(); }} disabled={busy}>
                                {busy ? 'بننشر…' : 'انشر إعلاني'}
                            </FileButton>
                            <FileButton variant="ghost" compact onClick={() => setPreview(false)}>رجوع</FileButton>
                        </div>
                    </div>
                ) : (
                    <div className="sj-actions">
                        <FileButton
                            variant={missing.length ? 'secondary' : 'primary'}
                            onClick={() => {
                                if (missing.length) {
                                    setFit({ ...fit, done: false });
                                    return;
                                }
                                setPreview(true);
                            }}
                        >
                            انشر نفسك
                        </FileButton>
                    </div>
                )}

                {error ? <p className="sj-empty-red">{error}</p> : null}
                {note ? <Caption>{note}</Caption> : null}
            </Group>

            <Group label="الناس اللي منشورة" heading>
                {allSeekers.length === 0 ? (
                    <p className="seeker-empty">لسه محدش نشر نفسه. أول واحد تنشره يظهر هنا.</p>
                ) : (
                    <div className="seeker-list">
                        {allSeekers.map((item) => (
                            <article className="seeker-card" key={item.id}>
                                <h3 className="seeker-name">{item.name}</h3>
                                <p className="seeker-role">{item.specialty}</p>
                                <div className="seeker-facts">
                                    <span className="seeker-fact">خبرة {item.years || 'غير مذكورة'}</span>
                                    <span className="seeker-fact">{item.area}</span>
                                </div>
                                <p className="seeker-phone" dir="ltr">{item.phone}</p>
                            </article>
                        ))}
                    </div>
                )}
            </Group>
        </>
    );
}
