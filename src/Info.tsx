import React from 'react';
import { Callout, Group, Paragraph, Text } from './kit';
import { go } from './nav';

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
