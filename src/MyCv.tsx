// «سيرتي»: سيرة بتتولد من بيانات المستخدم اللي كتبها بنفسه، جاهزة للطباعة PDF
// أو للمشاركة كنص. مفيش رفع لأي سيرفر ومفيش نشر تلقائي.
import React from 'react';
import { Caption, CopyButton, FileButton, Group, Paragraph, TextField } from './kit';
import { cvText, yearsWord, Fit } from './fit';
import { useFit } from './Fit';

function waCvLink(text: string) {
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function MyCv() {
    const [fit, setFit] = useFit();
    const text = cvText(fit);
    const exp = fit.exp || [];

    if (!fit.done) {
        return (
            <Group label="سيرتي" heading>
                <Paragraph>سيرتك بتتبني من بياناتك. سجّل بياناتك الأول، وبعدها تلاقي سيرتك جاهزة هنا.</Paragraph>
            </Group>
        );
    }

    return (
        <>
            <div className="cv-toolbar">
                <FileButton variant="primary" compact onClick={() => window.print()}>تحميل PDF</FileButton>
                <a className="cv-btn" href={waCvLink(text)} target="_blank" rel="noreferrer">مشاركة على واتساب</a>
                <CopyButton text={text} label="انسخ السيرة كنص" />
            </div>
            <Caption>السيرة على جهازك بس. مفيش حاجة بتترفع أو بتتبعت لحد غير لما تدوس انت.</Caption>

            <article className="cv-sheet" dir="rtl">
                <header className="cv-head">
                    <h1>{fit.name || 'الاسم'}</h1>
                    <p className="cv-line">{fit.fields.join(' · ')}</p>
                    <p className="cv-meta">
                        {fit.phone ? <span dir="ltr">{fit.phone}</span> : null}
                        {fit.area ? <span> · {fit.area}</span> : null}
                    </p>
                </header>

                <section className="cv-sec">
                    <h2>البيانات</h2>
                    <p>المؤهل: {fit.edu || 'غير مذكور'}</p>
                    <p>سنوات الخبرة: {fit.years || '0'}</p>
                    {fit.fields.length ? <p>المجالات: {fit.fields.join('، ')}</p> : null}
                </section>

                {exp.filter((item) => item.company || item.role).length ? (
                    <section className="cv-sec">
                        <h2>الخبرات</h2>
                        <ul>
                            {exp.filter((item) => item.company || item.role).map((item, index) => (
                                <li key={index}>
                                    <b>{item.role || 'دور'}</b>
                                    {item.company ? ` — ${item.company}` : ''}
                                    {item.years ? ` (${yearsWord(Number(item.years))})` : ''}
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}

                {fit.certs.trim() ? (
                    <section className="cv-sec">
                        <h2>الشهادات</h2>
                        <p>{fit.certs.trim()}</p>
                    </section>
                ) : null}

                <footer className="cv-foot">اتعملت من بيانات صاحبها على تطبيق رزق السوايسة</footer>
            </article>

            <Group label="كمّل سيرتك" heading>
                <TextField label="شهادات (افصل بينها بفاصلة)" value={fit.certs} onChange={(value) => setFit({ ...fit, certs: String(value) })} />
                {exp.map((item, index) => (
                    <div className="cv-exp-row" key={index}>
                        <TextField label="الدور" value={item.role} onChange={(value) => {
                            const next = [...exp];
                            next[index] = { ...item, role: String(value) };
                            setFit({ ...fit, exp: next });
                        }} />
                        <TextField label="الشركة" value={item.company} onChange={(value) => {
                            const next = [...exp];
                            next[index] = { ...item, company: String(value) };
                            setFit({ ...fit, exp: next });
                        }} />
                        <TextField label="سنوات" value={item.years} onChange={(value) => {
                            const next = [...exp];
                            next[index] = { ...item, years: String(value).replace(/[^0-9]/g, '').slice(0, 2) };
                            setFit({ ...fit, exp: next });
                        }} />
                        <button type="button" className="sj-link" onClick={() => setFit({ ...fit, exp: exp.filter((_, i) => i !== index) })}>شيل الخبرة</button>
                    </div>
                ))}
                {exp.length < 5 ? (
                    <FileButton variant="secondary" compact onClick={() => setFit({ ...fit, exp: [...exp, { company: '', role: '', years: '' }] })}>
                        أضف خبرة
                    </FileButton>
                ) : null}
            </Group>
        </>
    );
}
