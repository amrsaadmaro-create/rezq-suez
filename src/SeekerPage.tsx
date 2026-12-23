// صفحة الناشر: كل إعلان «شغلني» ليه صفحة لوحده على لينك #/seeker/<code>،
// وبتفتح عند أي حد من غير سيرفر لأن بيانات الإعلان جوه اللينك نفسه.
// الرقم مش بيتعرض في الكارت ولا في القايمة، وهنا بيظهر بس بعد ما الزائر يضغط.
import React, { useState } from 'react';
import { ButtonLink, Caption, CopyButton, FileButton, Group, Paragraph, useLocalState } from './kit';
import { adLink, decodeAd, postedLabel, SeekerAd } from './seeker';
import { waLink } from './store';

const SHARE_TEXT = 'إعلان على رزق السوايسة — شغلني';

function chips(ad: SeekerAd) {
    const list: string[] = [];
    if (ad.p.edu) list.push(ad.p.edu);
    if (ad.p.years) list.push(`خبرة ${ad.p.years} سنة`);
    if (ad.p.area) list.push(ad.p.area);
    if (ad.p.field) list.push(ad.p.field);
    if (ad.p.salary.trim()) list.push(`مطلوب ${ad.p.salary.trim()}`);
    return list;
}

export function SeekerPage({ code, onBack }: { code: string; onBack: () => void }) {
    const ad = React.useMemo(() => decodeAd(code), [code]);
    const [revealed, setRevealed] = useState(false);
    // الإعلان اللي بيتفتح من لينك بيتحفظ على الجهاز عشان يظهر في القايمة بعد كده.
    const [seen, setSeen] = useLocalState<SeekerAd[]>('rezq.seekerads.v1', []);
    const saved = React.useRef('');
    React.useEffect(() => {
        if (!ad || saved.current === ad.id) return;
        saved.current = ad.id;
        setSeen([ad, ...seen.filter((item) => item.id !== ad.id)].slice(0, 50));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ad?.id]);

    if (!ad) {
        return (
            <>
                <BackBarSimple onBack={onBack} label="رجوع" />
                <Group label="الإعلان مش موجود" heading>
                    <Paragraph>اللينك ناقص أو مش صحيح. اطلب من صاحبه يبعته تاني من «شغلني».</Paragraph>
                </Group>
            </>
        );
    }

    const link = adLink(code);
    const phone = ad.p.phone;
    const skills = ad.p.skills.split(/[،,\/]+/).map((item) => item.trim()).filter(Boolean);
    const canWhatsApp = Boolean(phone);
    const wa = canWhatsApp ? waLink(phone, `السلام عليكم، شفت إعلانك على رزق السوايسة (شغلني) وكنت عايز أستفسر.`) : '';

    return (
        <>
            <BackBarSimple onBack={onBack} label="رجوع" />
            <Group label="إعلان شغلني" heading>
                <article className="seeker-page">
                    <span className="seeker-badge">طالب شغل</span>
                    <h2 className="seeker-page-name">{ad.p.name}</h2>
                    {ad.p.role ? <p className="seeker-page-role">{ad.p.role}</p> : null}
                    {chips(ad).length ? (
                        <div className="seeker-facts">
                            {chips(ad).map((item) => <span key={item} className="seeker-fact">{item}</span>)}
                        </div>
                    ) : null}
                    {skills.length ? (
                        <div className="seeker-skills">
                            {skills.map((item) => <span key={item} className="seeker-skill">{item}</span>)}
                        </div>
                    ) : null}
                    {ad.p.bio.trim() ? <p className="seeker-page-bio">{ad.p.bio.trim()}</p> : null}
                    {ad.at ? <Caption>اتنشر {postedLabel(ad.at)}</Caption> : null}
                </article>

                <div className="seeker-contact">
                    <b>تواصل مع الناشر</b>
                    {!phone ? (
                        <p>الناشر مختار إن رقمه مايظهرش، فمفيش تواصل مباشر من الإعلان ده.</p>
                    ) : ad.p.contact === 'message' ? (
                        <>
                            <p>الرقم مش بيتعرض، بس تقدر تبعت رسالة على واتساب على طول.</p>
                            <div className="sj-actions">
                                <ButtonLink href={wa} variant="primary" compact>أرسل رسالة</ButtonLink>
                            </div>
                        </>
                    ) : revealed ? (
                        <>
                            <p className="seeker-phone" dir="ltr">{phone}</p>
                            <div className="sj-actions">
                                <ButtonLink href={`tel:+2${phone}`} variant="primary" compact>اتصل</ButtonLink>
                                <ButtonLink href={wa} variant="secondary" compact>واتساب</ButtonLink>
                                <CopyButton text={phone} label="انسخ الرقم" />
                            </div>
                        </>
                    ) : (
                        <div className="sj-actions">
                            <FileButton variant="primary" compact onClick={() => setRevealed(true)}>اطلب الرقم</FileButton>
                        </div>
                    )}
                </div>

                <div className="seeker-share">
                    <b>ابعت الإعلان لحد تاني</b>
                    <div className="sj-actions">
                        <CopyButton text={link} label="انسخ لينك الإعلان" />
                        <ButtonLink href={`https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT}\n${link}`)}`} variant="secondary" compact>واتساب</ButtonLink>
                        <ButtonLink href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(SHARE_TEXT)}`} variant="secondary" compact>تليجرام</ButtonLink>
                    </div>
                </div>
            </Group>
        </>
    );
}

// شريط رجوع بسيط لصفحة الناشر.
function BackBarSimple({ onBack, label }: { onBack: () => void; label: string }) {
    return (
        <div className="back-bar">
            <button type="button" className="back-btn" onClick={onBack}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                <span>{label}</span>
            </button>
        </div>
    );
}
