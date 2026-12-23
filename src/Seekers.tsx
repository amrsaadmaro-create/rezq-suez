// «شغلني»: كارت العامل بيتبني من بيانات الشخص نفسه — بيانات التسجيل اللي في
// «بياناتي» وبيانات «مناسب ليك» — مش من استمارة تانية. النشر بيبعت البيانات
// للقسم بعد معاينة واضحة، والإعلان بيتشال بكوده.
//
// الكارت كان بيقرا من «مناسب ليك» بس، فأي حد سجّل بياناته في التسجيل ومافتحش
// «مناسب ليك» كان كارتّه بيطلع «من غير اسم». دلوقتي الاتنين مصدر واحد للكارت.
import React, { useState } from 'react';
import { Callout, Caption, FileButton, Group, Paragraph } from './kit';
import { useLocalState } from './kit';
import { newCode, normalizeCode } from './code';
import { fetchSeekers, publishSeeker, removeSeeker, SeekerRow } from './lookup';
import { seekers, Seeker } from './seekers';
import { useFit } from './Fit';
import { Fit, yearsWord } from './fit';
import { toEnglishDigits, useProfile } from './store';
import { normalizeArea } from './jobs';
import { go } from './nav';
import { InstallCard } from './pwa';

// كارت العامل بعد ما نكمّل الناقص من بيانات التسجيل.
type Card = {
    name: string;
    phone: string;
    edu: Fit['edu'];
    years: string;
    fields: string[];
    area: string;
};

// المؤهل اللي بيتكتب في التسجيل بيتحوّل لخانة المؤهل اللي الكارت بيعرضها.
const EDU_FROM_QUALIFICATION: Record<string, Fit['edu']> = {
    'بكالوريوس': 'مؤهل عالي',
    'ماجستير أو دكتوراه': 'مؤهل عالي',
    'دبلوم فوق المتوسط': 'مؤهل عالي',
    'دبلوم فني أو متوسط': 'مؤهل متوسط',
    'ثانوية عامة': 'مؤهل متوسط',
    'إعدادية': 'مؤهل متوسط',
    'مؤهل آخر': '',
};

// سنين الخبرة: الرقم اللي اتكتب في التسجيل، وإلا صفر لو حالته «بدون خبرة».
function yearsFromProfile(experience: string, years: string) {
    const digits = toEnglishDigits(String(years || '')).replace(/[^0-9]/g, '');
    if (digits) return String(Number(digits));
    if (/بدون خبرة|مفيش خبرة|حديث التخرج|مبتدئ/.test(String(experience || ''))) return '0';
    return '';
}

// الكارت: «مناسب ليك» الأول لأنه أحدث وأدق، وبيتكمّل من التسجيل لو فاضي.
function cardOf(fit: Fit, profile: { name: string; phone: string; qualification: string; experience: string; years: string; specialty: string; area: string }): Card {
    const phone = toEnglishDigits(fit.phone || profile.phone || '').replace(/[^0-9]/g, '');
    return {
        name: String(fit.name || profile.name || '').trim(),
        phone,
        edu: fit.edu || (profile.qualification ? EDU_FROM_QUALIFICATION[profile.qualification] || '' : ''),
        years: fit.years || yearsFromProfile(profile.experience, profile.years),
        fields: fit.fields.length ? fit.fields : profile.specialty ? [profile.specialty] : [],
        area: fit.area || (profile.area ? normalizeArea(profile.area) : ''),
    };
}

function missingOf(card: Card) {
    const missing: string[] = [];
    if (!card.name) missing.push('الاسم');
    if (!/^01\d{9}$/.test(card.phone)) missing.push('الموبايل');
    if (!card.edu) missing.push('المؤهل');
    if (card.fields.length === 0) missing.push('المهنة');
    return missing;
}

function SeekerCard({ card }: { card: Card }) {
    const [showPhone, setShowPhone] = useState(false);
    return (
        <article className="seeker-card">
            <h3 className="seeker-name">{card.name}</h3>
            {card.fields.length ? <p className="seeker-role">{card.fields.join(' · ')}</p> : null}
            {card.edu || card.years || card.area ? (
                <div className="seeker-facts">
                    {card.edu ? <span className="seeker-fact">{card.edu}</span> : null}
                    {card.years ? <span className="seeker-fact">خبرة {yearsWord(Number(card.years))}</span> : null}
                    {card.area ? <span className="seeker-fact">{card.area}</span> : null}
                </div>
            ) : null}
            {card.phone ? (
                showPhone ? (
                    <p className="seeker-phone" dir="ltr">{card.phone}</p>
                ) : (
                    <button type="button" className="seeker-reveal" onClick={() => setShowPhone(true)}>اطلب الرقم</button>
                )
            ) : null}
        </article>
    );
}

export function Seekers() {
    const [fit, setFit] = useFit();
    const [profile] = useProfile();
    const card = cardOf(fit, profile);
    const missing = missingOf(card);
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

    // القايمة اللي بتتعرض: الشيت + اللي منشور محليًا، من غير تكرار لنفس الكود،
    // ومن غير أي كارت من غير اسم: الكارت من غير اسم مش بيتعرض للناس خالص.
    const fromSheet = list.map((row) => ({ id: row.code, name: row.name, specialty: row.role, years: row.years, area: row.area, phone: row.phone, code: row.code, at: row.at }));
    const allSeekers = [...fromSheet, ...mine, ...seekers]
        .filter((item, index, arr) => arr.findIndex((other) => other.code === item.code) === index)
        .filter((item) => String(item.name || '').trim().length > 0);

    async function publish() {
        setBusy(true);
        setError('');
        const code = newCode();
        const at = new Date();
        const ok = await publishSeeker({
            code,
            name: card.name,
            role: card.fields.join('، '),
            edu: card.edu,
            years: card.years || 'غير مذكور',
            area: card.area || 'غير مذكور',
            phone: card.phone,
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
                name: card.name,
                specialty: card.fields.join('، '),
                years: card.years,
                area: card.area,
                phone: card.phone,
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

    // «كمّل بياناتك» بيفتح شاشة البيانات نفسها (الاسم والموبايل والمؤهل والمجال)،
    // مش بيقعد مكانه من غير ما يعمل حاجة.
    function complete() {
        setFit({ ...fit, done: false });
        go('/fit');
    }

    return (
        <>
            <Group label="شغلني" heading>
                <Paragraph>ده كارتك اللي المعلن هيشوفه. مبني على بياناتك المسجلة، وبتقدر تعدّلها في أي وقت.</Paragraph>

                {missing.length ? (
                    <div className="seeker-fix-card">
                        <b>بياناتك ناقصة: {missing.join('، ')}</b>
                        <p>الكارت مش هيظهر للمعلنين غير لما تكمل اللي ناقص. الاسم والموبايل والمؤهل والمهنة هما اللي بيبانوا في الكارت.</p>
                        <FileButton variant="primary" compact onClick={complete}>كمّل بياناتك</FileButton>
                    </div>
                ) : (
                    <SeekerCard card={card} />
                )}

                {missing.length ? null : published ? (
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
                            variant="primary"
                            onClick={() => setPreview(true)}
                        >
                            انشر نفسك
                        </FileButton>
                    </div>
                )}

                {error ? <p className="sj-empty-red">{error}</p> : null}
                {note ? <Caption>{note}</Caption> : null}
            </Group>

            <Group label="ثبّت التطبيق" heading>
                <InstallCard />
            </Group>

            <Group label="الناس اللي منشورة" heading>
                {allSeekers.length === 0 ? (
                    <p className="seeker-empty">{loaded ? 'لسه محدش نشر نفسه. أول واحد تنشره يظهر هنا.' : 'بنحمّل…'}</p>
                ) : (
                    <div className="seeker-list">
                        {allSeekers.map((item) => (
                            <article className="seeker-card" key={item.id}>
                                <h3 className="seeker-name">{item.name}</h3>
                                {String(item.specialty || '').trim() ? <p className="seeker-role">{item.specialty}</p> : null}
                                <div className="seeker-facts">
                                    <span className="seeker-fact">خبرة {item.years || 'غير مذكورة'}</span>
                                    {String(item.area || '').trim() ? <span className="seeker-fact">{item.area}</span> : null}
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
