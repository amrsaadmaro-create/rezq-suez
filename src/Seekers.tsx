// «شغلني»: الشخص بيكتب بياناته مرة واحدة، بيطلع لنفسه إعلان شخصي، وإعلانه
// بيظهر تحت «الناس اللي منشورة» وأي حد يقدر يفتح صفحته ويشوف بياناته ويتواصل.
//
// مفيش سيرفر: بيانات الإعلان بتتحوّل كود جوه اللينك (seeker.ts)، فالصفحة بتفتح
// عند أي حد. القايمة على الجهاز بتجمع: إعلانك + الإعلانات اللي اتفتحت من لينكات
// على الجهاز ده + صفوف تاب «شغلني» القديمة لو الخدمة رجعت.
import React, { useState } from 'react';
import { Callout, Caption, ChoiceRow, CopyButton, FileButton, Group, Paragraph, TextField, useLocalState } from './kit';
import { fetchSeekers, SeekerRow } from './lookup';
import { InstallCard } from './pwa';
import { AREA_LIST, FIELD_LIST, normalizeArea } from './jobs';
import { qualifications, toEnglishDigits, useProfile, waLink } from './store';
import { useFit } from './Fit';
import {
    adLink,
    cleanPhone,
    CONTACT_OPTIONS,
    emptySeekerProfile,
    encodeAd,
    missingForAd,
    newAd,
    postedLabel,
    SeekerAd,
    SeekerProfile,
} from './seeker';
import { ButtonLink } from './kit';
import { go } from './nav';

// المؤهل اللي بيتكتب في التسجيل بيتحوّل لخانة المؤهل في الكارت.
const EDU_FROM_QUALIFICATION: Record<string, string> = {
    'بكالوريوس': 'مؤهل عالي',
    'ماجستير أو دكتوراه': 'مؤهل عالي',
    'دبلوم فوق المتوسط': 'مؤهل عالي',
    'دبلوم فني أو متوسط': 'مؤهل متوسط',
    'ثانوية عامة': 'مؤهل متوسط',
    'إعدادية': 'مؤهل متوسط',
    'مؤهل آخر': '',
};

function yearsFromProfile(experience: string, years: string) {
    const digits = toEnglishDigits(String(years || '')).replace(/[^0-9]/g, '');
    if (digits) return String(Number(digits));
    if (/بدون خبرة|مفيش خبرة|حديث التخرج|مبتدئ/.test(String(experience || ''))) return '0';
    return '';
}

// كارت مختصر في القايمة: الاسم والمهنة والبيانات الأساسية بس — من غير رقم،
// وبشارة «طالب شغل» عشان يبان إنه مش إعلان وظيفة.
export function SeekerAdCard({ ad, onOpen }: { ad: SeekerAd; onOpen: () => void }) {
    const facts = [ad.p.edu, ad.p.years ? `خبرة ${ad.p.years} سنة` : '', ad.p.area].filter(Boolean) as string[];
    return (
        <button type="button" className="seeker-card is-link" onClick={onOpen}>
            <span className="seeker-badge">طالب شغل</span>
            <h3 className="seeker-name">{ad.p.name}</h3>
            {ad.p.role ? <p className="seeker-role">{ad.p.role}</p> : null}
            {facts.length ? (
                <div className="seeker-facts">
                    {facts.map((item) => <span key={item} className="seeker-fact">{item}</span>)}
                </div>
            ) : null}
            <span className="seeker-open">افتح صفحة الناشر</span>
        </button>
    );
}

// كل إعلانات «شغلني» اللي على الجهاز: إعلاني المنشور + اللي اتفتح من لينكات
// + صفوف تاب «شغلني» القديمة لو الخدمة رجعت. الأحدث الأول.
// النداء على الخدمة بيتأجل لحد ما المستخدم يفتح تاب «بيدوّروا على شغل»،
// وبيبقى مرة واحدة في الجلسة. الرئيسية بتعرض اللي على الجهاز بس.
let seekersPromise: Promise<SeekerRow[] | null> | null = null;
let seekersCache: SeekerRow[] | null = null;

export function useSeekerAds(live = false): SeekerAd[] {
    const [ad] = useLocalState<SeekerAd | null>('rezq.seekerad.v1', null);
    const [seen] = useLocalState<SeekerAd[]>('rezq.seekerads.v1', []);
    const [sheetRows, setSheetRows] = useState<SeekerRow[]>(seekersCache || []);
    React.useEffect(() => {
        if (!live || seekersCache) return;
        let alive = true;
        if (!seekersPromise) seekersPromise = fetchSeekers();
        void seekersPromise.then((rows) => {
            if (rows) seekersCache = rows;
            if (alive && rows) setSheetRows(rows);
        });
        return () => {
            alive = false;
        };
    }, [live]);
    const published = ad && ad.status === 'published' ? ad : null;
    const fromSheet: SeekerAd[] = sheetRows.map((row) => ({
        id: row.code,
        at: row.at,
        status: 'published' as const,
        p: {
            ...emptySeekerProfile,
            name: row.name,
            phone: cleanPhone(row.phone),
            role: row.role,
            edu: row.edu,
            years: row.years,
            area: row.area,
            contact: 'show' as const,
        },
    }));
    return [published, ...seen.filter((item) => item.id !== (ad ? ad.id : '')), ...fromSheet]
        .filter((item): item is SeekerAd => Boolean(item) && Boolean(String(item!.p.name || '').trim()))
        .filter((item, index, arr) => arr.findIndex((other) => other.id === item.id) === index)
        .sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

export function openSeekerAd(target: SeekerAd) {
    window.location.hash = '#/seeker/' + encodeURIComponent(encodeAd(target));
}

// قايمة «بيدوّروا على شغل»: نفس الكروت، بتتستخدم في «شغلني» وفي تبويب الوظايف.
export function SeekersList({ limit, empty, live }: { limit?: number; empty?: string; live?: boolean }) {
    const list = useSeekerAds(live);
    const shown = limit ? list.slice(0, limit) : list;
    if (shown.length === 0) return <p className="seeker-empty">{empty || 'لسه محدش أظهر إعلانه. أول واحد يظهر هنا.'}</p>;
    return (
        <div className="seeker-list">
            {shown.map((item) => (
                <SeekerAdCard key={item.id} ad={item} onOpen={() => openSeekerAd(item)} />
            ))}
        </div>
    );
}

export function Seekers() {
    const [fit] = useFit();
    const [profile] = useProfile();
    const [card, setCard, cardMeta] = useLocalState<SeekerProfile>('rezq.seekerprofile.v1', emptySeekerProfile);
    const [ad, setAd] = useLocalState<SeekerAd | null>('rezq.seekerad.v1', null);
    const [seen, setSeen] = useLocalState<SeekerAd[]>('rezq.seekerads.v1', []);
    const [editing, setEditing] = useState(false);
    const seeded = React.useRef(false);

    // أول مرة: بنملا الكارت من بيانات التسجيل و«مناسب ليك» بدل ما نطلبها تاني.
    React.useEffect(() => {
        if (!cardMeta.ready || seeded.current) return;
        seeded.current = true;
        if (String(card.name || '').trim()) return;
        const seed: SeekerProfile = {
            ...card,
            name: String(fit.name || profile.name || '').trim(),
            phone: cleanPhone(fit.phone || profile.phone || ''),
            edu: fit.edu || (profile.qualification ? EDU_FROM_QUALIFICATION[profile.qualification] || '' : ''),
            years: fit.years || yearsFromProfile(profile.experience, profile.years),
            field: fit.fields[0] || profile.specialty || '',
            area: fit.area || (profile.area ? normalizeArea(profile.area) : ''),
            skills: String(profile.skills || ''),
            salary: String(profile.salary || ''),
            contact: card.contact || 'show',
        };
        if (seed.name || seed.phone) setCard(seed);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cardMeta.ready]);

    const missing = missingForAd(card);
    const published = ad && ad.status === 'published' ? ad : null;
    const myCode = published ? encodeAd(published) : '';

    function update<K extends keyof SeekerProfile>(key: K, value: SeekerProfile[K]) {
        setCard({ ...card, [key]: value });
    }

    function publish() {
        if (missing.length) {
            setEditing(true);
            return;
        }
        const next = newAd(card);
        setAd(next);
        setSeen([next, ...seen.filter((item) => item.id !== next.id)].slice(0, 50));
        setEditing(false);
    }

    function pause() {
        if (!ad) return;
        setAd({ ...ad, status: 'paused' });
    }

    return (
        <>
            <Group label="شغلني" heading>
                <ChoiceRow
                    label="نوع الإعلان"
                    options={[{ value: 'seeker', label: 'أنا طالب شغل' }, { value: 'employer', label: 'أنا معلن عن وظيفة' }]}
                    value="seeker"
                    onChange={(value) => { if (value === 'employer') go('/employer'); }}
                    twoColumns
                />
                <Paragraph>اكتب بياناتك مرة واحدة، وأظهر إعلانك. أي معلن يفتح صفحتك يشوف بياناتك ويتواصل معاك.</Paragraph>

                {!editing ? (
                    <>
                        <div className="seeker-status">
                            <span className={published ? 'seeker-pill is-on' : 'seeker-pill'}>
                                {published ? 'إعلانك منشور' : ad ? 'إعلانك موقوف' : 'لسه مظهرتش إعلانك'}
                            </span>
                            {ad ? <Caption>آخر تحديث {postedLabel(ad.at)}</Caption> : null}
                        </div>

                        {missing.length ? (
                            <div className="seeker-fix-card">
                                <b>ناقص: {missing.join('، ')}</b>
                                <p>مينفعش ننشر كارت ناقص. كمّل الحقول دي الأول.</p>
                                <FileButton variant="primary" compact onClick={() => setEditing(true)}>كمّل بياناتك</FileButton>
                            </div>
                        ) : (
                            <div className="seeker-card">
                                <h3 className="seeker-name">{card.name}</h3>
                                {card.role ? <p className="seeker-role">{card.role}</p> : null}
                                <div className="seeker-facts">
                                    {card.edu ? <span className="seeker-fact">{card.edu}</span> : null}
                                    {card.years ? <span className="seeker-fact">خبرة {card.years} سنة</span> : null}
                                    {card.area ? <span className="seeker-fact">{card.area}</span> : null}
                                    {card.salary.trim() ? <span className="seeker-fact">مطلوب {card.salary.trim()}</span> : null}
                                </div>
                                {card.bio.trim() ? <p className="seeker-page-bio">{card.bio.trim()}</p> : null}
                            </div>
                        )}

                        <div className="sj-actions">
                            {missing.length ? null : published ? (
                                <>
                                    <FileButton variant="secondary" compact onClick={pause}>وقّف الإعلان</FileButton>
                                    <FileButton variant="secondary" compact onClick={() => openSeekerAd(published)}>شوف صفحتك</FileButton>
                                </>
                            ) : (
                                <FileButton variant="primary" compact onClick={publish}>
                                    {ad ? 'انشر تاني' : 'أظهر إعلانك'}
                                </FileButton>
                            )}
                            <FileButton variant="secondary" compact onClick={() => setEditing(true)}>عدّل بياناتك</FileButton>
                        </div>

                        {published ? (
                            <div className="seeker-share">
                                <b>لينك إعلانك — ابعته لأي حد</b>
                                <Caption>لما تعدّل بياناتك، اللينك بيتغيّر — انسخه تاني.</Caption>
                                <div className="sj-actions">
                                    <CopyButton text={adLink(myCode)} label="انسخ لينك الإعلان" />
                                    <ButtonLink href={`https://wa.me/?text=${encodeURIComponent(`إعلاني على رزق السوايسة — شغلني\n${adLink(myCode)}`)}`} variant="secondary" compact>واتساب</ButtonLink>
                                    <ButtonLink href={`https://t.me/share/url?url=${encodeURIComponent(adLink(myCode))}&text=${encodeURIComponent('إعلاني على رزق السوايسة — شغلني')}`} variant="secondary" compact>تليجرام</ButtonLink>
                                </div>
                            </div>
                        ) : null}
                    </>
                ) : (
                    <div className="seeker-form">
                        <TextField label="الاسم" value={card.name} onChange={(value) => update('name', String(value))} />
                        <TextField
                            label="رقم الموبايل"
                            value={card.phone}
                            inputMode="numeric"
                            onChange={(value) => update('phone', cleanPhone(toEnglishDigits(String(value))))}
                        />
                        <Caption>أرقام إنجليزية بس، ويبدأ بـ01. الرقم مش بيظهر في القايمة.</Caption>
                        <TextField label="المهنة" value={card.role} onChange={(value) => update('role', String(value))} />
                        <ChoiceRow
                            label="المؤهل"
                            options={qualifications.map((value) => ({ value, label: value }))}
                            value={card.edu}
                            onChange={(value) => update('edu', value)}
                            twoColumns
                        />
                        <TextField
                            label="سنين الخبرة"
                            value={card.years}
                            inputMode="numeric"
                            onChange={(value) => update('years', toEnglishDigits(String(value)).replace(/[^0-9]/g, '').slice(0, 2))}
                        />
                        <ChoiceRow
                            label="المجال"
                            options={FIELD_LIST.map((value) => ({ value, label: value }))}
                            value={card.field}
                            onChange={(value) => update('field', value)}
                            twoColumns
                        />
                        <ChoiceRow
                            label="المنطقة / السكن"
                            options={[...AREA_LIST].map((value) => ({ value, label: value }))}
                            value={card.area}
                            onChange={(value) => update('area', value)}
                            twoColumns
                        />
                        <TextField label="الراتب المطلوب (اختياري)" value={card.salary} onChange={(value) => update('salary', String(value))} />
                        <TextField label="مهارات (افصل بينها بفاصلة)" value={card.skills} onChange={(value) => update('skills', String(value))} />
                        <div className="sj-field">
                            <span className="sj-label">نبذة قصيرة</span>
                            <textarea
                                className="sj-textarea"
                                rows={4}
                                maxLength={400}
                                value={card.bio}
                                onChange={(event) => update('bio', event.target.value)}
                                placeholder="اكتب سطرين عن شغلك وخبرتك."
                            />
                        </div>
                        <ChoiceRow
                            label="طريقة التواصل"
                            options={CONTACT_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
                            value={card.contact}
                            onChange={(value) => update('contact', value as SeekerProfile['contact'])}
                        />
                        {card.contact === 'hide' ? (
                            <Callout title="الرقم مش هيبقى في الإعلان" tone="warning">
                                لو اخترت «مخفي»، رقمك بيتشال من بيانات الإعلان خالص، والناس مش هتلاقي طريقة تتواصل بيها معاك.
                            </Callout>
                        ) : null}
                        <div className="sj-actions">
                            <FileButton variant="primary" compact onClick={() => setEditing(false)}>تمام، احفظ</FileButton>
                            {missing.length ? <Caption>ناقص: {missing.join('، ')}</Caption> : null}
                        </div>
                    </div>
                )}

                {published ? (
                    <Caption>
                        صفحتك: <span dir="ltr">{adLink(myCode).slice(0, 60)}…</span>
                    </Caption>
                ) : null}
            </Group>

            <Group label="ثبّت التطبيق" heading>
                <InstallCard />
            </Group>

            <Group label="بيدوّروا على شغل" heading>
                <SeekersList live />
                <Caption>الإعلانات بتظهر هنا من الجهاز ده ومن اللينكات اللي بتتفتح عليه. مفيش سيرفر بيجمعها.</Caption>
            </Group>
        </>
    );
}
