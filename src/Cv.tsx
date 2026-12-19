import { go } from './nav';
import React from 'react';
import { Bullets, Callout, Caption, CopyButton, Group, Link, Paragraph, Text } from './kit';
import { ageNumber, clean, cvLines, cvProblems, experienceLine, phoneDigits, useProfile } from './store';

export function Cv() {
    const [profile] = useProfile();
    const lines = cvLines(profile);
    const problems = cvProblems(profile);
    const empty = lines.length === 0;

    if (problems.length > 0) {
        return (
            <>
                <Group label="السيرة الذاتية" heading>
                    <Callout title="السيرة مش جاهزة لسه" tone="warning">
                        مش هنكتب سيرة ناقصة أو فيها غلط. صلّح الحاجات دي الأول، وبعدها السيرة بتتبني لوحدها:
                    </Callout>
                    <Bullets items={problems.map((problem) => `${problem.field}: ${problem.message}`)} />
                    <Text>
                        <Paragraph>
                            <button type="button" className="sj-link" onClick={() => go('/register')}>افتح بياناتي وصلّحها</button>. كل اللي مكتوب فوق بيتعدّل من هناك.
                        </Paragraph>
                    </Text>
                </Group>
            </>
        );
    }

    return (
        <>
            <Group label="السيرة الذاتية" heading>
                {empty ? (
                    <Callout title="لسه مفيش بيانات" tone="note">
                        <button type="button" className="sj-link" onClick={() => go('/register')}>سجّل بياناتك</button> الأول، والسيرة بتتبني لوحدها من اللي بتكتبه.
                    </Callout>
                ) : (
                    <div className="sj-cv">
                        <p className="sj-cv-name">{clean(profile.name)}</p>
                        <p className="sj-cv-contact">
                            {[phoneDigits(profile.phone), clean(profile.email), clean(profile.area)].filter(Boolean).map((line) => <span key={line}>{line}<br /></span>)}
                        </p>
                        <dl className="sj-cv-facts">
                            {ageNumber(profile.age) ? (<><dt>السن</dt><dd>{ageNumber(profile.age)} سنة</dd></>) : null}
                            {profile.qualification ? (<><dt>المؤهل</dt><dd>{profile.qualification}</dd></>) : null}
                            {profile.experience ? (<><dt>الخبرة</dt><dd>{experienceLine(profile)}</dd></>) : null}
                            {profile.military ? (<><dt>التجنيد</dt><dd>{profile.military}</dd></>) : null}
                            {profile.gender ? (<><dt>النوع</dt><dd>{profile.gender}</dd></>) : null}
                        </dl>
                        {clean(profile.roles) ? (
                            <section className="sj-cv-section">
                                <h4>الخبرة العملية</h4>
                                <p>{clean(profile.roles)}</p>
                            </section>
                        ) : null}
                        {clean(profile.skills) ? (
                            <section className="sj-cv-section">
                                <h4>المهارات</h4>
                                <p>{clean(profile.skills)}</p>
                            </section>
                        ) : null}
                        {clean(profile.courses) ? (
                            <section className="sj-cv-section">
                                <h4>الدورات والشهادات</h4>
                                <p>{clean(profile.courses)}</p>
                            </section>
                        ) : null}
                        {clean(profile.languages) ? (
                            <section className="sj-cv-section">
                                <h4>اللغات</h4>
                                <p>{clean(profile.languages)}</p>
                            </section>
                        ) : null}
                    </div>
                )}
            </Group>

            <Group label="استخدام السيرة الذاتية">
                {empty ? null : <CopyButton text={cvLines(profile).join('\n')} label="انسخ السيرة كنص" />}
                <Text>
                    <Paragraph>
                        <button type="button" className="sj-link" onClick={() => go('/register')}>تعديل بياناتي</button> · <button type="button" className="sj-link" onClick={() => go('/')}>الوظايف</button>
                    </Paragraph>
                </Text>
            </Group>
        </>
    );
}
