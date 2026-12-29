import React, { useEffect, useState } from 'react';
import { Callout, Facts, Group, Paragraph, Text } from './kit';
import { go } from './nav';
import { EMPTY_STATS, fetchVisitStats, VisitStats } from './visits';

// بيانات التواصل الحقيقية اللي عمرو وافق عليها. الرقم بصيغة دولية في اللينكات.
export const CONTACT_PHONE = '+201554888862';
export const CONTACT_PHONE_TEXT = '01554888862';
export const CONTACT_EMAIL = 'amrox707@gmail.com';

function Logo() {
    return (
        <div className="info-logo">
            <div className="info-mark" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="7.4" width="18" height="12.4" rx="2.4" />
                    <path d="M9 7.4V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.6" />
                    <path d="M3 12.6h18" />
                </svg>
            </div>
            <div>
                <p className="info-name">رزق السوايسة</p>
                <p className="info-tag">وظايف السويس والمنطقة</p>
            </div>
        </div>
    );
}

export function Contact() {
    return (
        <Group label="تواصل معنا" heading>
            <div className="info-card">
                <Logo />
                <p className="info-lead">وظايف متأكدة من إعلانها الأصلي، وتقديم من جوه التطبيق.</p>
                <hr className="info-line" />
                <button type="button" className="info-row" onClick={() => go('/privacy')}>سياسة الخصوصية</button>
                <a className="info-row" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>
                <a className="info-row" href={`tel:${CONTACT_PHONE}`} dir="ltr">اتصال · {CONTACT_PHONE_TEXT}</a>
                <a className="info-row" href={`https://wa.me/${CONTACT_PHONE.replace('+', '')}`} dir="ltr">واتساب · {CONTACT_PHONE_TEXT}</a>
                <button type="button" className="info-row" onClick={() => go('/privacy')}>خصوصية القياسات والزيارات</button>
            </div>
        </Group>
    );
}

const SECTIONS: { title: string; body: React.ReactNode }[] = [
    {
        title: 'البيانات التي نجمعها',
        body: (
            <ul className="info-list">
                <li>الاسم، رقم الموبايل، الإيميل (اختياري)، السن.</li>
                <li>المنطقة، المجال، المؤهل، الموقف من التجنيد، النوع.</li>
                <li>الخبرة العملية وسنينها، المهارات بدرجاتها، مهارات الكمبيوتر، رخصة القيادة.</li>
                <li>الراتب المطلوب لو كتبته في «شغلني».</li>
            </ul>
        ),
    },
    {
        title: 'كيف نستخدمها',
        body: (
            <ul className="info-list">
                <li>عشان نرشّح لك وظايف على قد مجالك وسكنك وخبرتك.</li>
                <li>عشان نكتبلك رسالة التقديم الجاهزة ببياناتك.</li>
                <li>عشان تقدر تتابع تقديماتك بالكود أو برقم موبايلك.</li>
            </ul>
        ),
    },
    {
        title: 'من يراها',
        body: (
            <ul className="info-list">
                <li>بياناتك محفوظة على جهازك، والتسجيل بيتسجل في كشف التسجيلات عند إدارة التطبيق.</li>
                <li>الشركة اللي بتقدّم عليها بتشوف بياناتك وقت التقديم بس، ولو وافقت إنها تروحلها من جوه التطبيق.</li>
                <li>مفيش أي شركة تانية بتشوف بياناتك، ومفيش بيع أو مشاركة مع جهات إعلانية.</li>
                <li>فيه عدّاد زيارات مجمّع: بنسجّل إن التطبيق اتفتح، وأول صفحة اتفتحت، والمنطقة لو انت حدّدتها في بياناتك، وعدد ضغطات «كلّم» و«واتساب» — من غير اسم ولا رقم ولا IP ولا أي بيانات شخصية، ومش بيتبعت لأي جهة تانية.</li>
            </ul>
        ),
    },
    {
        title: 'مدة الاحتفاظ',
        body: (
            <Paragraph>بنحتفظ ببيانات التسجيل والتقديمات طول ما الحساب شغال عشان تقدر تتابع تقديماتك. لو طلبت حذف بياناتك، بنشيل سطر التسجيل والتقديمات المرتبطة بيه.</Paragraph>
        ),
    },
    {
        title: 'حقوقك وحذف بياناتك',
        body: (
            <Paragraph>
                تقدر تطلب حذف بياناتك في أي وقت من تاب «شكوى»، أو بالتواصل معانا على الرقم أو الإيميل تحت، وبننفذ الطلب على السطر المسجل.
            </Paragraph>
        ),
    },
    {
        title: 'التواصل',
        body: (
            <ul className="info-list">
                <li><a href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a></li>
                <li><a href={`tel:${CONTACT_PHONE}`} dir="ltr">{CONTACT_PHONE_TEXT}</a></li>
            </ul>
        ),
    },
];

export function Privacy() {
    return (
        <Group label="سياسة الخصوصية" heading>
            <div className="info-card">
                <h2 className="info-title">سياسة الخصوصية</h2>
                <p className="info-lead">مكتوبة على اللي التطبيق بيعمله فعلاً، من غير وعود مش مطبقة.</p>
                {SECTIONS.map((section) => (
                    <section key={section.title} className="info-section">
                        <h3>{section.title}</h3>
                        <Text>{section.body}</Text>
                    </section>
                ))}
                <Callout title="ملاحظة" tone="note">
                    مفيش تشفير خاص بينا وبينك: البيانات بتتحفظ في حساب جوجل بتاع التطبيق (شيت التسجيلات) وفي جهازك.
                </Callout>
                <p className="info-lang"><button type="button" className="sj-link" onClick={() => go('/contact')}>English</button></p>
            </div>
        </Group>
    );
}


// صفحة «ثبّت التطبيق»: خطوات أندرويد وآيفون، وزرار رجوع للموقع.
export function Install() {
    return (
        <Group label="ثبّت التطبيق" heading>
            <div className="info-card">
                <Logo />
                <h2 className="info-title" style={{ marginTop: 12 }}>ثبّت تطبيق رزق السوايسة</h2>
                <p className="info-lead">ثبّته على الشاشة الرئيسية وافتحه بضغطة، من غير ما تدوّر على اللينك كل مرة.</p>
                <section className="info-section">
                    <h3>على أندرويد</h3>
                    <ol className="info-steps">
                        <li>افتح الموقع في <b>Chrome</b> واضغط قائمة ⋮</li>
                        <li>اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»</li>
                        <li>أكّد التثبيت وافتح رزق السوايسة من الأيقونة</li>
                    </ol>
                </section>
                <section className="info-section">
                    <h3>على آيفون</h3>
                    <ol className="info-steps">
                        <li>افتح الموقع في <b>Safari</b></li>
                        <li>اضغط زرار المشاركة (المربع اللي فيه سهم لفوق)</li>
                        <li>اختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة»</li>
                    </ol>
                </section>
                <button type="button" className="btn-outline-wide" onClick={() => go('/')}>رجوع للموقع</button>
            </div>
        </Group>
    );
}

const FAQ: { q: string; a: React.ReactNode }[] = [
    { q: 'إزاي أقدّم على وظيفة؟', a: 'سجّل بياناتك مرة واحدة من «بياناتي»، افتح الوظيفة، دوس «قدّم من التطبيق»، وبعدها ابعت الرسالة الجاهزة للشركة على رقمها أو إيميلها وسجّل إنك قدمت.' },
    { q: 'هل لازم أعمل حساب؟', a: 'لأ. مفيش باسورد ولا حساب. بياناتك بتتحفظ على جهازك، والتسجيل بياخد كود قصير تقدر تتابع بيه من أي موبايل.' },
    { q: 'هل التطبيق مجاني؟', a: 'أيوه. التقديم على الوظايف مجاني، والنشر للشركات مجاني كمان في النسخة دي.' },
    { q: 'مين بيشوف بياناتي؟', a: 'بياناتك على جهازك، وإدارة التطبيق بتشوف التسجيل عشان تتابع معاك. الشركة اللي بتقدّم عليها بتشوف بياناتك وقت التقديم بس ولو أنت وافقت من جوه التطبيق.' },
    { q: 'إزاي أعرف إن تقديمي اتشاف؟', a: 'من «تقديماتي»: اكتب رقم موبايلك أو كودك، وهتشوف كل تقديم وحالته — تم التقديم، تم مشاهدة ملفك، القبول أو الرفض.' },
    { q: 'إزاي أنشر وظيفة كشركة؟', a: 'من «للشركات»: اكتب اسم الشركة ورقمك واسم الوظيفة ومجالها، وإحنا نراجعها وننشرها. وبنفس الرقم تشوف وظايفك وكل واحد قدّم.' },
    { q: 'هل في وظايف في منطقتي؟', a: 'في الفلترة اختار منطقتك (السويس، العين السخنة، الأدبية، رأس سدر، الأربعين، عتاقة) وهتشوف الوظايف المتاحة فيها بعددها.' },
];

// صفحة «أسئلة شائعة» بشكل أكورديون: كارت لكل سؤال، واحد مفتوح في المرة.
export function Faq() {
    const [open, setOpen] = React.useState<number | null>(0);
    return (
        <Group label="أسئلة شائعة" heading>
            <div className="faq-list">
                {FAQ.map((item, index) => {
                    const isOpen = open === index;
                    return (
                        <div key={item.q} className={isOpen ? 'faq-card is-open' : 'faq-card'}>
                            <button
                                type="button"
                                className="faq-q"
                                aria-expanded={isOpen}
                                onClick={() => setOpen(isOpen ? null : index)}
                            >
                                <span>{item.q}</span>
                                <span className="faq-mark" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                            </button>
                            {isOpen ? <div className="faq-a">{item.a}</div> : null}
                        </div>
                    );
                })}
            </div>
        </Group>
    );
}


// صفحة «أرقام التطبيق»: أرقام مجمّعة بس — كام جلسة فتح، وآخر ٧ أيام، وأكتر
// المناطق، وكام واحد دوس «كلّم» أو «واتساب». مفيش أي بيانات شخصية هنا.
export function AppStats() {
    const [stats, setStats] = useState<VisitStats>(EMPTY_STATS);
    const [busy, setBusy] = useState(true);
    useEffect(() => {
        let alive = true;
        void fetchVisitStats().then((value) => {
            if (!alive) return;
            setStats(value);
            setBusy(false);
        });
        return () => {
            alive = false;
        };
    }, []);
    const items = [
        { label: 'زيارات النهارده', value: stats.today },
        { label: 'آخر ٧ أيام', value: stats.week },
        { label: 'إجمالي الزيارات', value: stats.total },
        { label: 'ضغطات «كلّم»', value: stats.calls },
        { label: 'ضغطات «واتساب»', value: stats.whatsapps },
    ];
    return (
        <Group label="أرقام التطبيق" heading>
            <div className="info-card">
                <h2 className="info-title">أرقام التطبيق</h2>
                <p className="info-lead">أرقام مجمّعة من غير أي بيانات شخصية: مفيش اسم ولا رقم ولا IP.</p>
                {busy ? <Text>بنجيب الأرقام…</Text> : null}
                {!busy && !stats.ok ? (
                    <Callout title="العدّاد لسه مش متفعّل" tone="note">
                        التطبيق بيسجّل الزيارات، لكن صفحة الأرقام محتاجة آخر نسخة من خدمة الشيت. أول ما تتنشر، الأرقام هتظهر هنا لوحدها.
                    </Callout>
                ) : null}
                {stats.ok ? (
                    <>
                        <Facts items={items} />
                        <h3>أكتر ٣ مناطق</h3>
                        {stats.areas.length === 0 ? (
                            <Text>لسه محدش حدّد منطقته في الزيارات المسجلة.</Text>
                        ) : (
                            <ul className="info-list">
                                {stats.areas.slice(0, 3).map((area) => (
                                    <li key={area.name}>{area.name}: {area.count} زيارة</li>
                                ))}
                            </ul>
                        )}
                    </>
                ) : null}
                <Callout title="إزاي بنحسب" tone="note">
                    كل مرة التطبيق يتفتح بنسجّل صف واحد بس: التاريخ، أول صفحة اتفتحت، المنطقة لو المستخدم حدّدها، وعدد ضغطات «كلّم» و«واتساب» في نفس الجلسة.
                </Callout>
            </div>
        </Group>
    );
}
