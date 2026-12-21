import { go } from './nav';
import React, { useMemo, useState } from 'react';
import {
    Bullets,
    ButtonLink,
    Callout,
    Caption,
    ChoiceRow,
    CopyButton,
    Facts,
    FileButton,
    Group,
    Link,
    Paragraph,
    Row,
    Rows,
    Text,
    TextField,
} from './kit';
import { CHECKED, CHECKED_ISO, areaText, checkedOf, publicSource, useJobs } from './jobs';
import type { Job } from './jobs';
import { saveApplication } from './lookup';
import { postToInbox, stampRef, verificationRef } from './send';
import { useCode } from './code';
import { rankJobs, canSuggest } from './store';
import type { Applications } from './store';
import {
    applyMessage,
    applySubject,
    ageNumber,
    areas,
    channelFor,
    clean,
    cvProblems,
    cvText,
    dateText,
    dateTimeText,
    verificationAgeDays,
    toEnglishDigits,
    experienceLine,
    phoneDigits,
    experienceOptions,
    genders,
    mailLink,
    militaryOptions,
    profileErrors,
    Profile,
    qualifications,

    useProfile,
    waLink,
} from './store';

// بحث حقيقي عن صفحة الشركة على فيسبوك، وبحث عن مكانها على الخريطة — للوظايف
// اللي طريقة تقديمها نص بس (Inbox أو التقديم في الفرع).
function facebookSearch(company: string) {
    return `https://www.facebook.com/search/top?q=${encodeURIComponent(company)}`;
}

function mapsSearch(job: { company: string; areas: string[] }) {
    const place = job.areas[0] || 'السويس';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.company} ${place}`)}`;
}


// سطر المكان: المنطقة + التفصيل اللي في الإعلان لو موجود ومختلف عنها.
export function placeLine(job: { areas?: string[]; placeText?: string }) {
    const area = Array.isArray(job.areas) && job.areas.length ? job.areas.join(' · ') : 'مكان غير مذكور';
    const detail = String(job.placeText || '').trim();
    if (!detail || detail === area) return area;
    return `${area} — ${detail}`;
}

// اسم الدومين بس للشيب اللي بيفتح الإعلان الأصلي (اللينك الكامل في href).
export function sourceHost(url: string) {
    const match = String(url || '').match(/^https?:\/\/([^/]+)/i);
    return match ? match[1].replace(/^www\./, '') : 'الإعلان الأصلي';
}

// نص الإعلان من غير اللينك الطويل اللي في آخره: اللينك له زرار لوحده.
export function adDetails(value: string) {
    const text = String(value || '')
        .replace(/\s*[—–-]?\s*المصدر\s*:\s*https?:\/\/\S+/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return text || 'الشروط مش مكتوبة في الإعلان — اسأل الشركة في المقابلة.';
}

// المرتب: لو الإعلان مفيهوش رقم بنقولها صريحة بدل ما نسيبها فاضية.
export function salaryLine(job: { salary?: string; salaryKnown?: boolean }) {
    const text = String(job.salary || '').trim();
    if (!text || /^غير مذكور$/i.test(text)) return 'المرتب مش مذكور في الإعلان';
    return text;
}

const steps = ['بياناتك', 'السيرة الذاتية', 'ابعت التقديم'];

// تاريخ قصير (20/12/2026) بدل الاسم الطويل، عشان سطر «آخر تحقق» يفضل سطر واحد.
export function shortDate(iso: string) {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? `${match[3]}/${match[2]}/${match[1]}` : String(iso || '');
}

// اللينك في «طريقة التقديم» بيتحوّل لزرار، والنص بيفضل من غير اللينك الطويل.
export function applyTextOnly(value: string) {
    return String(value || '')
        .replace(/https?:\/\/\S+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/[·—\-–,،]\s*$/, '')
        .trim();
}

// لو صفحة الوظيفة وقعت لأي سبب، الشاشة دي بتعرض بيانات الوظيفة الأساسية
// (العنوان والشركة والمكان والراتب والشروط وطريقة التقديم ولينك الإعلان)
// بدل رسالة خطأ فاضية. كل حقل هنا مقروء بأمان، مفيش أي helper ممكن يقع.
export function JobCrashCard({ job, onBack }: { job?: Job; onBack: () => void }) {
    const text = (value: any, fallback = '') => {
        try {
            const out = String(value ?? '').trim();
            return out || fallback;
        } catch {
            return fallback;
        }
    };
    const place = (() => {
        try {
            return Array.isArray(job && job.areas) && job!.areas.length > 0 ? job!.areas.join(' · ') : 'مكان غير مذكور';
        } catch {
            return 'مكان غير مذكور';
        }
    })();
    const rawApply = text(job && job.apply);
    const phone = (rawApply.match(/01\d{9}/) || [''])[0] || (text(job && (job as any).phone).match(/01\d{9}/) || [''])[0];
    const email = (rawApply.match(/[\w.\-+]+@[\w.\-]+\.\w+/) || [''])[0] || text(job && job.applyEmail);
    const link = /^https?:\/\//.test(text(job && job.sourceUrl)) && !(job && job.sourceIsSheet) ? text(job && job.sourceUrl) : '';
    return (
        <Group label="الوظيفة" heading>
            <Text>
                <Paragraph>
                    {text(job && job.title, 'وظيفة')} — {text(job && job.company, 'شركة')}
                </Paragraph>
            </Text>
            <Facts
                items={[
                    { label: 'مكان العمل', value: placeLine({ areas: job && job.areas, placeText: job && job.placeText }) },
                    { label: 'المجال', value: text(job && job.category, 'غير محدد') },
                    { label: 'المرتب', value: salaryLine({ salary: text(job && job.salary), salaryKnown: job && job.salaryKnown }) },
                    { label: 'المؤهل والخبرة', value: text(job && job.req, 'الشروط مش مكتوبة في الإعلان') },
                    { label: 'تاريخ النشر', value: text(job && job.postedLabel, 'غير مذكور') },
                    { label: 'طريقة التقديم', value: applyTextOnly(rawApply) || 'من صفحة الإعلان (الزرار تحت)' },
                ]}
            />
            <div className="sj-actions">
                {phone ? <ButtonLink href={`tel:${phone}`} variant="primary" compact>كلّم الرقم</ButtonLink> : null}
                {phone ? <ButtonLink href={waLink(phone, 'السلام عليكم، بقدم على وظيفة ' + text(job && job.title))} variant="primary" compact>ابعتها واتساب</ButtonLink> : null}
                {email ? <ButtonLink href={`mailto:${email}`} variant="secondary" compact>ابعت إيميل</ButtonLink> : null}
                {link ? <ButtonLink href={link} variant="secondary" compact>افتح الإعلان الأصلي</ButtonLink> : null}
                <FileButton variant="ghost" compact onClick={onBack}>رجوع للوظايف</FileButton>
            </div>
        </Group>
    );
}



// زرار «شارك»: بيشارك لينك الوظيفة نفسه (#/job/<id>) مع نص قصير جاهز
// للجروبات على واتساب. لو الجهاز مش بيدعم المشاركة، بينسخ النص واللينك.
function ShareButton({ job }: { job: Job }) {
    const [done, setDone] = useState(false);
    async function share() {
        const base = `${window.location.origin}${window.location.pathname}`;
        const url = `${base}#/job/${encodeURIComponent(job.id)}`;
        const text = `${job.title} — ${job.company}${job.areas && job.areas.length ? ` (${job.areas.join(' · ')})` : ''}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: text, text, url });
                return;
            }
        } catch {
            return;
        }
        try {
            await navigator.clipboard.writeText(`${text}\n${url}`);
            setDone(true);
            window.setTimeout(() => setDone(false), 2500);
        } catch {
            /* المتصفح رافض النسخ */
        }
    }
    return (
        <FileButton variant="secondary" compact onClick={() => { void share(); }}>
            {done ? 'اتنسخ اللينك' : 'شارك الوظيفة'}
        </FileButton>
    );
}

export function JobPage({ jobId, onBack, apps, onApplied }: {
    jobId: string;
    onBack: () => void;
    apps: Applications;
    onApplied: (id: string) => void;
}) {
    const id = jobId;
    const allJobs = useJobs();
    const job = useMemo(() => allJobs.find((item) => item.id === id), [allJobs, id]);
    const [profile, setProfile, profileSaved] = useProfile();
    const [code] = useCode();

    const [step, setStep] = useState(0);
    const [asked, setAsked] = useState(false);
    const [blocked, setBlocked] = useState(false);
    // سبب المنع: بنقوله للمستخدم بالظبط بدل ما الزرار يعمل لا شيء.
    const [blockReason, setBlockReason] = useState('');
    // موافقة صريحة على إن بياناته تروح للشركة. من غيرها بياناته متطلعش للشركة خالص.
    const [share, setShare] = useState('');
    // مفيش أي حساب على الوظيفة قبل التأكد إنها موجودة: الصفحة كانت بتقع لما
    // الوظيفة تختفي من القايمة (بعد تحديث الشيت) بدل ما تقول «مش موجودة».
    if (!job) {
        return (
            <Group label="الوظيفة" heading>
                <Callout title="الوظيفة مش موجودة" tone="warning">
                    الوظيفة دي مش في القايمة. ارجع للقايمة واختار وظيفة تانية.
                </Callout>
                <div className="sj-actions">
                    <FileButton variant="secondary" compact onClick={onBack}>رجوع للوظايف</FileButton>
                </div>
            </Group>
        );
    }

    const age = verificationAgeDays(String(checkedOf(job).iso || ''));
    // لينك المصدر ممكن يكون فاضي في صف غريب: بنستخدم نص فاضي بدل ما `.replace` تقع.
    // لينك الإعلان الأصلي بس — لينك الشيت الخاص مش بيتعرض ولا بيتفتح.
    const sourceUrl = publicSource(job);
    const channel = channelFor({ ...job, apply: String(job.apply || '') });
    // الصفوف اللي طريقة تقديمها نص: بنعرف من النص إذا كانت فيسبوك/Inbox ولا فرع،
    // عشان نحط زرار حقيقي بدل ما نسيب المستخدم قدام نص بس.
    const applyText = String(job.apply || '');
    const applyIsFacebook = /فيسبوك|Inbox|انبوكس/i.test(applyText);
    const applyIsBranch = /فرع|مقابل|الإدارة|الادارة|الحضور|بالمقر/i.test(applyText);
    const cvIssues = cvProblems(profile);
    const cvReady = cvIssues.length === 0;
    // مفيش رسالة تقديم بسيرة ناقصة: لو السيرة فيها نقص بنقول النقص ومش بنطلع رسالة.
    const message = cvReady ? applyMessage(profile, job) : '';
    const subject = applySubject(job);
    const errors = profileErrors(profile);
    const appliedOn = apps[job.id];
    // الترشيح مش أساسي في الصفحة: لو حصل فيه أي غلط بنعرض الصفحة من غيره.
    const similar = (() => {
        try {
            return job && canSuggest(profile) ? rankJobs(profile, apps, { sameAs: job, excludeId: job.id, limit: 3 }) : [];
        } catch {
            return [];
        }
    })();

    function patch(key: keyof Profile, value: string) {
        const next = key === 'phone' || key === 'years' ? toEnglishDigits(value) : value;
        setProfile({ ...profile, [key]: next });
    }

    function askForCheck() {
        if (!job) return;
        const at = new Date();
        setAsked(true);
        void postToInbox(
            {
                'المرجع': verificationRef(job.id, at),
                'رقم الوظيفة': job.id,
                'الوظيفة': job.title,
                'الشركة': job.company,
                'لينك الإعلان': sourceUrl,
                'آخر تحقق': CHECKED_ISO,
                'التاريخ': dateTimeText(at),
            },
            `تحديث وظيفة رزق السوايسة — ${verificationRef(job.id, at)}`,
        );
    }

    function markApplied() {
        // مفيش تسجيل تقديم من غير رقم موبايل صح. لو الرقم ناقص أو غلط بنوقف
        // وبنقول الغلط فين، بدل ما نبعت مرجع مقطوع أو تقديم من غير رقم.
        if (errors.phone) {
            setBlocked(true);
            setBlockReason('phone');
            setStep(0);
            return;
        }
        // مفيش تسجيل تقديم من غير قرار واضح في مشاركة البيانات.
        if (!share) {
            setBlocked(true);
            setBlockReason('share');
            const consent = document.getElementById('apply-consent');
            if (consent && typeof consent.scrollIntoView === 'function') consent.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        setBlocked(false);
        setBlockReason('');
        const at = new Date();
        onApplied(job.id);
        // نسخة من التقديم بتروح لإدارة التطبيق كمان، عشان يبقى عندهم سجل مين قدّم على إيه.
        const phone = phoneDigits(profile.phone);
        const ref = stampRef('RZ-APP', phone, at);
        const how = channel.kind === 'phone' ? `تليفون الشركة ${channel.phone}` : channel.kind === 'email' ? `إيميل ${channel.address}` : `صفحة الإعلان على ${job.sourceName}`;
        void postToInbox(
            {
                'المرجع': ref,
                'رقم الكود': code,
                'حالة التقديم': 'تم التقديم',
                'الوظيفة': job.title,
                'الشركة': job.company,
                'مكان العمل': areaText(job),
                'الاسم الرباعي': clean(profile.name),
                'الموبايل': phone,
                'السن': ageNumber(profile.age),
                'التخصص': clean(profile.specialty),
                'الإيميل': clean(profile.email),
                'المؤهل': profile.qualification,
                'الموقف من التجنيد': profile.military,
                'النوع': profile.gender,
                'الخبرة': experienceLine(profile),
                'السكن': profile.area,
                'طريقة التقديم': how,
                'الموافقة على مشاركة البيانات مع الشركة': share,
                'لينك الإعلان': sourceUrl,
                'التاريخ': dateTimeText(at),
            },
            `تقديم رزق السوايسة — ${ref}`,
            clean(profile.email) || undefined,
        );
        // نسخة في الشيت كمان، عشان «متابعة» تشتغل من أي جهاز.
        void saveApplication({
            code,
            phone,
            job: job.id,
            title: job.title,
            company: job.company,
            date: dateTimeText(at),
        });
    }

    return (
        <>
            <Group label="الوظيفة" heading>
                <Text>
                    <Paragraph>
                        {job.title} — {job.company}
                    </Paragraph>
                </Text>
                <p>
                    <span className={appliedOn ? 'sj-status is-done' : job.status === 'closed' ? 'sj-status is-closed' : 'sj-status is-open'}>
                        <span className="sj-dot" aria-hidden="true" />
                        {appliedOn ? 'تم التسجيل' : job.status === 'closed' ? 'غير متاحة' : 'متاحة للتقديم'}
                    </span>
                </p>
                <Facts
                    items={[
                        { label: 'الشركة', value: String(job.company || '—') },
                        { label: 'مكان العمل', value: placeLine(job) },
                        { label: 'المجال', value: job.category },
                        { label: 'المرتب', value: salaryLine(job) },
                        { label: 'تاريخ النشر', value: `${job.postedLabel} · تحقق ${shortDate(checkedOf(job).iso)}` },
                    ]}
                />
                <Group label="تفاصيل الإعلان" heading>
                    <Text>
                        <Paragraph>{adDetails(job.req)}</Paragraph>
                    </Text>
                    <Rows>
                        <Row name="طريقة التقديم" value={applyTextOnly(job.apply) || 'من صفحة الإعلان (الزرار تحت)'} />
                    </Rows>
                </Group>

                {sourceUrl && !job.sourceIsSheet ? (
                    <Rows>
                        {/* اللينك الأصلي كامل وقابل للدوس. لو مفيش لينك مسجّل، السطر
                            بيختفي خالص بدل ما يعرض دومين فاضي — وطريقة التواصل
                            الحقيقية (واتساب/إيميل/تليفون) موجودة في قسم التقديم. */}
                        <Row
                            name="الإعلان الأصلي"
                            value={
                                <a className="sj-source-link" href={sourceUrl} target="_blank" rel="noreferrer">
                                    {sourceHost(sourceUrl)} ↗
                                </a>
                            }
                        />
                    </Rows>
                ) : null}
                <div className="sj-actions">
                    {job.sourceIsSheet || !sourceUrl ? null : <ButtonLink href={sourceUrl} variant="secondary" compact>{job.cta}</ButtonLink>}
                    <ShareButton job={job} />
                    <FileButton variant="ghost" compact onClick={onBack}>رجوع للوظايف</FileButton>
                    <FileButton variant="secondary" compact onClick={askForCheck}>{asked ? 'طلب التحديث وصل' : 'حدّث التحقق'}</FileButton>
                </div>
                {asked ? (
                    <Callout title="طلب التحديث اتسجل" tone="note">
                        هنراجع الإعلان تاني ونحدّث بياناته. الزر ده مش معناه إن الوظيفة لسه شغالة، ولا بيغيّر تاريخ آخر تحقق.
                    </Callout>
                ) : null}
                {age > 14 ? (
                    <Callout title="التحقق قديم" tone="warning">
                        آخر تحقق على الوظيفة دي كان من {age} يوم. الإعلان ممكن يكون اتقفل أو اتشغل، فاسأل قبل ما تعتمد عليه.
                    </Callout>
                ) : null}
            </Group>

            {appliedOn ? (
                <Group label="تقديمك">
                    <Callout title="قدّمت على الوظيفة دي" tone="note">
                        سجلنا التقديم يوم {dateText(new Date(appliedOn))}. السجل على جهازك انت بس، ومحدش بيشوفه.
                    </Callout>
                </Group>
            ) : null}

            <Group label="قدّم على الوظيفة" heading>
                {job.status === 'closed' ? (
                    <Callout title="الوظيفة دي غير متاحة للتقديم" tone="warning">
                        الإعلان اتقفل أو اتشغل، فالتقديم عليها مقفول من التطبيق. تحت فيه وظايف تانية متاحة.
                    </Callout>
                ) : channel.kind === 'phone' ? (
                    <>
                        <Callout title="التقديم بالتليفون" tone="note">
                            الإعلان فيه رقم: {channel.phone}. كلّمهم أو ابعت واتساب بالرسالة الجاهزة، وابعتهوم السيرة الذاتية معاك.
                        </Callout>
                        <div className="sj-actions">
                            <ButtonLink href={`tel:${channel.phone}`} variant="primary" compact>كلّم الرقم</ButtonLink>
                            <ButtonLink href={waLink(channel.phone, message)} variant="primary" compact>ابعتها واتساب</ButtonLink>
                            <CopyButton text={message} label="انسخ الرسالة مع السيرة" />
                        </div>
                    </>
                ) : channel.kind === 'email' ? (
                    <>
                        <Callout title="التقديم بالإيميل" tone="note">
                            الإعلان فيه إيميل: {channel.address}. الزرار بيفتح تطبيق الإيميل والرسالة جاهزة ببياناتك، وتضيف السيرة الذاتية قبل الإرسال.
                        </Callout>
                        <div className="sj-actions">
                            <ButtonLink href={mailLink(channel.address, subject, message)} variant="primary" compact>افتح الإيميل</ButtonLink>
                            <CopyButton text={message} label="انسخ الرسالة مع السيرة" />
                        </div>
                    </>
                ) : job.sourceIsSheet ? (
                    // الإعلان جاي من شيت الشركات ومفيهوش رقم ولا إيميل ولا لينك:
                    // بنعرض طريقة التقديم المكتوبة، وبنحط أقرب زرار حقيقي متاح.
                    <>
                        <Callout title={applyIsBranch ? 'التقديم في الفرع' : 'التقديم من صفحة الشركة'} tone="note">
                            {job.apply && job.apply !== 'من التطبيق'
                                ? `طريقة التقديم المكتوبة في الإعلان: ${job.apply}.`
                                : 'الإعلان مش فيه رقم ولا إيميل ولا لينك تقديم.'}{' '}
                            {applyIsBranch
                                ? 'يعني التقديم بيحصل في الفرع/المكان نفسه — شوف مكان الشركة تحت.'
                                : 'لو الإعلان على فيسبوك، ابعت رسالة على صفحة الشركة، والرسالة الجاهزة تحت تنسخها معاك.'}
                        </Callout>
                        <div className="sj-actions">
                            {applyIsFacebook ? (
                                <ButtonLink href={facebookSearch(job.company)} variant="primary" compact>
                                    دوّر على صفحة الشركة على فيسبوك
                                </ButtonLink>
                            ) : null}
                            <ButtonLink href={mapsSearch(job)} variant="secondary" compact>
                                شوف مكان الشركة على الخريطة
                            </ButtonLink>
                            <CopyButton text={message} label="انسخ الرسالة مع السيرة" />
                        </div>
                    </>
                ) : (
                    <>
                        <Callout title="التقديم من صفحة الإعلان" tone="note">
                            الإعلان مش فيه رقم ولا إيميل، والتقديم عليه من {job.sourceName} نفسه. افتح الإعلان وكمّل التقديم هناك، والرسالة الجاهزة تحت تنسخها معاك.
                        </Callout>
                        <div className="sj-actions">
                            {sourceUrl ? <ButtonLink href={sourceUrl} variant="primary" compact>افتح الإعلان الأصلي</ButtonLink> : null}
                            <CopyButton text={message} label="انسخ الرسالة مع السيرة" />
                        </div>
                    </>
                )}
                {job.status === 'closed' ? null : (
                    <div className="sj-actions">
                        <FileButton
                            variant="secondary"
                            compact
                            onClick={() => {
                                setStep(0);
                                const box = document.getElementById('apply-steps');
                                if (box && typeof box.scrollIntoView === 'function') box.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                        >
                            قدّم من التطبيق خطوة بخطوة
                        </FileButton>
                    </div>
                )}
            </Group>

            {job.status === 'closed' ? null : (
            <>
            <div id="apply-steps" />
            {!cvReady ? (
                <>
                    <Callout title="السيرة ناقصة للتقديم من التطبيق" tone="warning">
                        التقديم المباشر (واتساب/إيميل/لينك الإعلان) شغال زي ما هو. بس لو عايز تبعتها من التطبيق برسالة جاهزة، صلّح الحاجات دي الأول:
                    </Callout>
                    <Bullets items={cvIssues.map((problem) => `${problem.field}: ${problem.message}`)} />
                </>
            ) : null}
            <Group label={`خطوة ${step + 1} من 3`} heading={steps[step]}>
                {step === 0 ? (
                    <div className="sj-form">
                        {blocked && errors.phone ? (
                            <Callout title="التقديم مش هيتسجل من غير رقم موبايل" tone="warning">
                                {errors.phone} اكتب الرقم هنا الأول، وبعد كده ارجع لخطوة الإرسال ودوس «قدّمت خلاص» تاني.
                            </Callout>
                        ) : null}
                        <TextField label="الاسم الرباعي" value={profile.name} onChange={(value) => patch('name', value)} />
                        {errors.name ? <Caption>{errors.name}</Caption> : null}
                        <TextField label="رقم الموبايل" value={profile.phone} onChange={(value) => patch('phone', value)} />
                        {errors.phone ? <Caption>{errors.phone}</Caption> : null}
                        <Caption>أرقام إنجليزية فقط</Caption>
                        <TextField label="الإيميل (اختياري)" value={profile.email} onChange={(value) => patch('email', value)} />
                        {errors.email ? <Caption>{errors.email}</Caption> : null}
                        <TextField label="السن (من 18 لـ 50 سنة)" value={profile.age} onChange={(value) => patch('age', value)} />
                        {errors.age ? <Caption>{errors.age}</Caption> : null}
                        <TextField label="التخصص (اختياري)" value={profile.specialty} onChange={(value) => patch('specialty', value)} />
                        <ChoiceRow label="المؤهل" options={qualifications.map((value) => ({ value, label: value }))} value={profile.qualification} onChange={(value) => patch('qualification', value)} />
                        {errors.qualification ? <Caption>{errors.qualification}</Caption> : null}
                        <ChoiceRow label="الموقف من التجنيد" options={militaryOptions.map((value) => ({ value, label: value }))} value={profile.military} onChange={(value) => patch('military', value)} />
                        {errors.military ? <Caption>{errors.military}</Caption> : null}
                        <ChoiceRow label="النوع" options={genders.map((value) => ({ value, label: value }))} value={profile.gender} onChange={(value) => patch('gender', value)} />
                        {errors.gender ? <Caption>{errors.gender}</Caption> : null}
                        <ChoiceRow label="الخبرة" options={experienceOptions.map((value) => ({ value, label: value }))} value={profile.experience} onChange={(value) => patch('experience', value)} />
                        {errors.experience ? <Caption>{errors.experience}</Caption> : null}
                        {profile.experience === 'عندي خبرة' ? <TextField label="سنين الخبرة" value={profile.years} onChange={(value) => patch('years', value)} /> : null}
                        {errors.years ? <Caption>{errors.years}</Caption> : null}
                        <ChoiceRow label="ساكن فين" options={areas.map((value) => ({ value, label: value }))} value={profile.area} onChange={(value) => patch('area', value)} />
                        <FileButton variant="primary" onClick={() => setStep(1)}>التالي: السيرة الذاتية</FileButton>
                        {Object.keys(errors).length > 0 ? <Caption>فيه حقول ناقصة فوق. تقدر تكملها بعدين، بس التقديم محتاجها كلها.</Caption> : null}
                        {profileSaved.ready && profileSaved.message ? <Caption>{profileSaved.message}</Caption> : null}
                    </div>
                ) : null}

                {step === 1 ? (
                    <div className="sj-form">
                        <TextField label="الخبرة العملية (كل وظيفة في سطر)" value={profile.roles} onChange={(value) => patch('roles', value)} />
                        <TextField label="المهارات" value={profile.skills} onChange={(value) => patch('skills', value)} />
                        <TextField label="الدورات والشهادات (اختياري)" value={profile.courses} onChange={(value) => patch('courses', value)} />
                        <TextField label="اللغات (اختياري)" value={profile.languages} onChange={(value) => patch('languages', value)} />
                        <div className="sj-actions">
                            <FileButton variant="primary" onClick={() => setStep(2)}>التالي: ابعت التقديم</FileButton>
                            <FileButton variant="ghost" onClick={() => setStep(0)}>رجوع للبيانات</FileButton>
                            <button type="button" className="sj-link" onClick={() => go('/cv')}>شوف السيرة كاملة</button>
                        </div>
                        {cvText(profile) ? <CopyButton text={cvText(profile)} label="انسخ السيرة كنص" /> : null}
                    </div>
                ) : null}

                {step === 2 ? (
                    <div className="sj-form">
                        {!cvReady ? (
                            <Callout title="مش هنطلع رسالة بسيرة ناقصة" tone="warning">
                                {`ناقص: ${cvIssues.map((problem) => problem.field).join('، ')}. كمّلهم من خطوة البيانات أو السيرة، وبعد كده الرسالة بتتكتب كاملة بالسيرة.`}
                            </Callout>
                        ) : null}
                        {Object.keys(errors).length > 0 ? (
                            <Callout title="البيانات ناقصة" tone="warning">
                                فيه حقول مطلوبة فاضية ({Object.keys(errors).length}). ارجع للخطوة الأولى وكمّلها قبل ما تبعت.
                                <div className="sj-actions">
                                    <FileButton variant="primary" compact onClick={() => { setStep(0); const box = document.getElementById('apply-steps'); if (box && typeof box.scrollIntoView === 'function') box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                                        كمّل البيانات الناقصة
                                    </FileButton>
                                </div>
                            </Callout>
                        ) : (
                            <Callout title="الرسالة جاهزة ببياناتك" tone="note">
                                دي الرسالة اللي هتبعتها للشركة. راجعها، وبعدين اختار طريقة الإرسال تحت.
                            </Callout>
                        )}

                {channel.kind === 'email' ? (
                            <Callout title="التقديم بالإيميل" tone="note">
                                ابعت على {channel.address}. زرار «افتح الإيميل» بيفتح تطبيق الإيميل عندك والرسالة جاهزة، وتضيف السيرة الذاتية من هناك قبل الإرسال.
                            </Callout>
                        ) : channel.kind === 'phone' ? (
                            <Callout title="التقديم برقم الشركة" tone="note">
                                رقم الشركة في الإعلان: {channel.phone}. كلّمهم أو ابعت واتساب بالرسالة الجاهزة، وابعتهوم السيرة الذاتية معاك.
                            </Callout>
                        ) : (
                            <Callout title="التقديم من صفحة الإعلان" tone="note">
                                الإعلان ده التقديم عليه من {job.sourceName} نفسه. افتح الإعلان وكمّل التقديم هناك، ولو فيه إيميل أو رقم أو «عرض بيانات الاتصال»، ابعت الرسالة اللي تحت زي ما هي ومعاها السيرة الذاتية.
                            </Callout>
                        )}

                        <Text>
                            <Paragraph>{message.split('\n').map((line, index) => <span key={`${index}-${line}`}>{line}<br /></span>)}</Paragraph>
                        </Text>

                        <div className="sj-actions">
                            {channel.kind === 'email' ? (
                                <ButtonLink href={mailLink(channel.address, subject, message)} variant="primary" compact>افتح الإيميل</ButtonLink>
                            ) : null}
                            {channel.kind === 'phone' ? (
                                <>
                                    <ButtonLink href={waLink(channel.phone, message)} variant="primary" compact>ابعتها واتساب</ButtonLink>
                                    <ButtonLink href={`tel:${channel.phone}`} variant="secondary" compact>كلّم الرقم</ButtonLink>
                                </>
                            ) : null}
                            {sourceUrl ? <ButtonLink href={sourceUrl} variant={channel.kind === 'source' ? 'primary' : 'secondary'} compact>افتح الإعلان الأصلي</ButtonLink> : null}
                            <CopyButton text={message} label="انسخ الرسالة بس (لو الموقع بيطلب ترفع السيرة لوحدها)" />
                        </div>

                        <Callout title="بياناتك بتروح فين" tone="note">
                            لما تدوس «قدّمت خلاص»: اسمك ورقم موبايلك ومؤهلك وسكنك وخبرتك بيوصلوا لإدارة التطبيق. ولو وافقت تحت، بنبعتهم كمان للشركة اللي ناشرة الوظيفة عشان تكلمك. لو مش موافق، بياناتك مش هتطلع للشركة.
                        </Callout>
                        <div id="apply-consent">
                            <ChoiceRow
                                label="أوافق إن بياناتي (الاسم والرقم والمؤهل والخبرة) تروح للشركة اللي ناشرة الوظيفة؟"
                                options={[{ value: 'أوافق', label: 'أوافق' }, { value: 'مش موافق', label: 'مش موافق' }]}
                                value={share}
                                onChange={(value) => { setShare(value); setBlockReason(''); }}
                            />
                        </div>
                        {!share ? <Caption>لازم تختار «أوافق» أو «مش موافق» قبل ما تسجّل التقديم.</Caption> : null}
                        {blockReason === 'share' ? (
                            <Callout title="اختار الأول: أوافق ولا مش موافق" tone="warning">
                                قبل ما نسجّل التقديم لازم تختار «أوافق» أو «مش موافق» على سؤال مشاركة بياناتك فوق، وبعدها دوس «قدّمت خلاص» تاني.
                            </Callout>
                        ) : null}
                        {blockReason === 'phone' ? (
                            <Callout title="رقم الموبايل مطلوب" tone="warning">
                                {errors.phone} اكتب الرقم في خطوة البيانات، وبعدها دوس «قدّمت خلاص» تاني.
                            </Callout>
                        ) : null}
                        <div className="sj-actions">
                            <FileButton variant={errors.phone || !share ? 'secondary' : 'primary'} compact onClick={markApplied}>قدّمت خلاص</FileButton>
                            <FileButton variant="ghost" compact onClick={() => setStep(1)}>رجوع للسيرة</FileButton>
                        </div>
                    </div>
                ) : null}
            </Group>
            </>
            )}

            {job ? (
                <Group label="وظايف زيها" heading>
                    {similar.length === 0 ? (
                        <Callout title="مفيش وظيفة شبهها دلوقتي" tone="note">
                            مفيش وظيفة مفتوحة تانية قريبة من دي في المجال أو المكان. القايمة كلها في صفحة الوظايف.
                        </Callout>
                    ) : (
                        <div className="sj-list">
                            {similar.map(({ job: other, reasons }) => (
                                <article key={other.id} className="sj-card">
                                    <div className="sj-card-title">
                                        <h3 className="sj-title">{other.title}</h3>
                                        <p className="sj-company">{other.company}</p>
                                    </div>
                                    <div className="sj-tags">
                                        <span className="sj-tag sj-place">{areaText(other)}</span>
                                        <span className="sj-tag">{other.category}</span>
                                        <span className={other.status === 'closed' ? 'sj-status is-closed' : 'sj-status is-open'}>
                                            <span className="sj-dot" aria-hidden="true" />
                                            {other.status === 'closed' ? 'غير متاحة' : 'متاحة للتقديم'}
                                        </span>
                                    </div>
                                    {reasons.length > 0 ? (
                                        <div className="sj-tags">
                                            {reasons.map((reason) => <span key={reason} className="sj-tag sj-why">{reason}</span>)}
                                        </div>
                                    ) : null}
                                    <div className="sj-actions">
                                        {publicSource(other) ? (
                                            <ButtonLink href={publicSource(other)} variant="ghost" compact>{other.cta}</ButtonLink>
                                        ) : (
                                            <FileButton variant="ghost" compact onClick={() => onBack()}>شوف التفاصيل</FileButton>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </Group>
            ) : null}

            <Group label="قبل ما تبعت">
                <Callout title="السيرة الذاتية" tone="warning">
                    التطبيق مش بيرفع ملف السيرة لوحده: انت اللي بتضيف الملف من تطبيق الإيميل أو الواتساب عندك قبل ما تبعت. الرسالة والبيانات جاهزين هنا.
                </Callout>
                <Callout title="الراتب" tone="warning">
                    «غير مذكور» معناها إن الإعلان نفسه مفيهوش رقم. اسأل عن الراتب في المقابلة قبل أي التزام.
                </Callout>
            </Group>
        </>
    );
}
