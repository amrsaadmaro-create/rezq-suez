import { go } from './nav';
import React, { useEffect, useMemo, useState } from 'react';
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
import { trackTap } from './visits';
import { areaText, checkedOf, loadJobDetails, findPhone, publicSource, useJobs, getJobs } from './jobs';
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


// اسم الشركة في رأس صفحة الوظيفة: كتير من الإعلانات بتحط العنوان جوه اسم
// الشركة («غير مذكور (كافيه — شارع المحافظة، السويس)»)، وسطر المكان تحتيه
// بيكرر نفس العنوان. بنسيب نوع المكان بس («كافيه») ونشيل تفاصيل العنوان.
export function companyLine(company: string, placeText?: string) {
    const text = String(company || '').trim();
    const match = text.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    if (!match) return text;
    const base = match[1].trim();
    const inside = match[2].trim();
    if (!inside) return base;
    const placeWords = /السويس|السخنة|الأدبية|عتاقة|الأربعين|رأس سدر|فيصل|الجناين|شارع|كورنيش|ميدان|مول|فرع|حي\s/;
    const detail = String(placeText || '');
    const kept = inside
        .split(/\s*[—–]\s*|\s*،\s*/)
        .map((part) => part.trim())
        .filter((part) => part && !placeWords.test(part) && !(detail && detail.includes(part)));
    if (!kept.length) return base || 'غير مذكور';
    return `${base} (${kept.join(' · ')})`;
}

// سطر المكان: المنطقة + التفصيل اللي في الإعلان لو موجود ومختلف عنها.
// التفصيل بيتشال منه اسم المنطقة اللي فوقه، عشان ما يتكتبش مرتين
// («السويس — السويس — شارع المحافظة»).
export function placeLine(job: { areas?: string[]; placeText?: string }) {
    const list = Array.isArray(job.areas) && job.areas.length ? job.areas : [];
    const area = list.length ? list.join(' · ') : 'مكان غير مذكور';
    let detail = String(job.placeText || '').trim();
    if (!detail || detail === area) return area;
    // بنشيل أي اسم منطقة معروفة من أول التفصيل (مع الفاصل اللي بعده).
    const stripped = detail.replace(/^\s*(?:السويس|العين السخنة|السخنة|الأدبية|رأس سدر|الأربعين|عتاقة|فيصل|الجناين)\s*[—–\-/،,]?\s*/, '').trim();
    if (stripped) detail = stripped;
    if (!detail || detail === area || list.includes(detail)) return area;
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
// النص اللي بيتعرض في سطر «طريقة التقديم»: لازم يكون طريقة تقديم حقيقية
// مكتوبة في الإعلان (رقم/إيميل/موقع/فرع). أي نص بديل زي «من التطبيق» أو
// «من صفحة الإعلان (الزرار تحت)» بيتشال خالص بدل ما يشاور على زرار مش موجود.
export function realApplyText(value: string) {
    const text = applyTextOnly(value);
    if (!text) return '';
    if (/^من التطبيق$/.test(text)) return '';
    if (/^من صفحة الإعلان/.test(text)) return '';
    return text;
}

export function applyTextOnly(value: string) {
    let text = String(value || '')
        .replace(/https?:\/\/\S+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/[·—\-–,،]\s*$/, '')
        .trim();
    // «لينك فرصنا: https://…» اللينك بيتحوّل لزرار، فبيفضل «لينك فرصنا:» معلّق
    // في الآخر. بنكتب اسم الموقع بدل العلامة الفاضية عشان السطر يبقى مفهوم.
    const linkOnly = text.match(/^(?:لينك|رابط|الموقع|موقع)\s*:?\s*(.+?)\s*[:：]\s*$/);
    if (linkOnly && linkOnly[1]) {
        text = `من موقع ${linkOnly[1].replace(/\s*(?:لينك|رابط|الموقع|موقع)$/, '').trim()}`;
    } else {
        text = text.replace(/\s*[:：]\s*$/, '').trim();
    }
    // اللينك لما بيتشال من وسط الجملة بيسيب قوس فاضي: «LinkedIn ( أو من…».
    // بنشيل الأقواس اللي مالقيتش ليها قفلة، ونلمّ المسافات اللي بعدها.
    if (text.includes('(') && !text.includes(')')) text = text.replace(/[（(]\s*/g, '');
    if (text.includes(')') && !text.includes('(')) text = text.replace(/\s*[)）]/g, '');
    return text.replace(/\s{2,}/g, ' ').trim();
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
                    ...(realApplyText(rawApply) ? [{ label: 'طريقة التقديم', value: realApplyText(rawApply) }] : []),
                ]}
            />
            <div className="sj-actions">
                {phone ? <ButtonLink href={`tel:${phone}`} variant="primary" compact onClick={() => trackTap('call')}>كلّم الرقم</ButtonLink> : null}
                {phone ? <ButtonLink href={waLink(phone, 'السلام عليكم، بقدم على وظيفة ' + text(job && job.title))} variant="primary" compact onClick={() => trackTap('whatsapp')}>ابعتها واتساب</ButtonLink> : null}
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
    // نص الإعلان بيتجاب عند فتح الوظيفة، مش مع القايمة. الخطاف قبل أي return
    // شرطي عشان ترتيب الخطافات ما يتغيّرش بين الرسمات.
    useEffect(() => {
        void loadJobDetails();
    }, [id]);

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
    // زراير التقديم الحقيقية: الرقم اللي في الإعلان (أو من غير صفر)، والإيميل لو موجود.
    const applyPhone = findPhone(applyText) || findPhone(String(job.req || ''));
    const applyEmailAddr = String(job.applyEmail || '').match(/[\w.\-+]+@[\w.\-]+\.\w+/)?.[0] || '';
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
    // «وظايف زيها»: نفس المجال الأول، وبعدها نفس المنطقة لو المجال ملقاش غيرها.
    // مش محتاجة أي بيانات من المستخدم عشان تشتغل.
    const similar = (() => {
        try {
            if (!job) return [];
            const open = getJobs().filter((item) => item.id !== job.id && item.status !== 'closed');
            const sameField = open.filter((item) => item.category === job.category);
            const sameArea = open.filter(
                (item) => item.category !== job.category && Array.isArray(item.areas) && Array.isArray(job.areas) && item.areas.some((area) => job.areas.includes(area)),
            );
            return [...sameField, ...sameArea].slice(0, 3).map((item) => ({ job: item, reasons: [] as string[] }));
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
                'آخر تحقق': checkedOf(job).iso,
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
            <section className="job-head">
                <h1 className="job-h1">{job.title}</h1>
                <p className="job-sub">{companyLine(job.company, job.placeText)} · {placeLine(job)}</p>
                <p className="job-badges">
                    <span className={appliedOn ? 'sj-status is-done' : job.status === 'closed' ? 'sj-status is-closed' : 'sj-status is-open'}>
                        <span className="sj-dot" aria-hidden="true" />
                        {appliedOn ? 'تم التسجيل' : job.status === 'closed' ? 'الإعلان مقفول' : 'الإعلان مفتوح'}
                    </span>
                    <span className="sj-tag">{job.category}</span>
                </p>
            </section>
            <div className="job-facts">
                <div className="job-fact"><span>الراتب</span><b>{salaryLine(job)}</b></div>
                <div className="job-fact"><span>تاريخ النشر</span><b>{job.postedLabel}</b></div>
            </div>
            {job.status === 'closed' ? (
                <Callout title="الإعلان مقفول" tone="warning">
                    ميعاد التقديم على الإعلان ده عدّى، أو عدّى عليه أكتر من شهر من غير جديد. بنراجع الإعلان قبل ما نرجّعه، فلو عندك طريق تاني للشركة اسأل الأول.
                </Callout>
            ) : (
                <div className="sj-actions job-apply">
                    {applyPhone ? <ButtonLink href={`tel:${applyPhone}`} variant="primary" compact onClick={() => trackTap('call')}>كلّم الرقم</ButtonLink> : null}
                    {applyPhone ? <ButtonLink href={waLink(applyPhone, `السلام عليكم، بقدم على وظيفة ${job.title}`)} variant="primary" compact onClick={() => trackTap('whatsapp')}>ابعتها واتساب</ButtonLink> : null}
                    {applyEmailAddr ? <ButtonLink href={mailLink(applyEmailAddr, subject, cvReady ? message : '')} variant="secondary" compact onClick={() => trackTap('email')}>ابعت إيميل</ButtonLink> : null}
                </div>
            )}
            <div className="job-detail">
                <h2 className="job-h2">تفاصيل الإعلان</h2>
                <p className="job-text">{adDetails(job.req)}</p>
                {realApplyText(job.apply) ? (
                    <p className="job-text"><b>طريقة التقديم:</b> {realApplyText(job.apply)}</p>
                ) : null}
            </div>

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
                {job.sourceIsSheet || !sourceUrl ? null : (
                    <div className="job-cta">
                        <ButtonLink href={sourceUrl} variant="primary">افتح الإعلان الأصلي</ButtonLink>
                    </div>
                )}
                <div className="job-secondary">
                    <ShareButton job={job} />
                    <FileButton variant="ghost" compact onClick={onBack}>رجوع للوظايف</FileButton>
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
                                            {other.status === 'closed' ? 'الإعلان مقفول' : 'الإعلان مفتوح'}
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
                <Callout title="الراتب" tone="warning">
                    «غير مذكور» معناها إن الإعلان نفسه مفيهوش رقم. اسأل عن الراتب في المقابلة قبل أي التزام.
                </Callout>
            </Group>
        </>
    );
}
