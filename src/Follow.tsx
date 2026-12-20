import React, { useState } from 'react';
import { Callout, FileButton, Group, Paragraph, Text, TextField } from './kit';
import { byPhone, lookup, LookupResult, STAGES, Stage } from './lookup';
import { clean, useApplications, useProfile } from './store';
import { useCode } from './code';
import { go } from './nav';

// المراحل: نقطة على خط واحد. اللي وصلها مليانة وكحلي، اللي بعده فاضي ورصاصي،
// والخط كحلي لحد آخر مرحلة وصلها. آخر نقطة بتبقى خضرا أو حمرا لما القرار ينزل.
function stageIndex(stage: Stage) {
    if (stage === 'viewed') return 1;
    if (stage === 'accepted' || stage === 'rejected') return 2;
    return 0;
}

function decisionLabel(stage: Stage) {
    if (stage === 'accepted') return 'تم القبول';
    if (stage === 'rejected') return 'تم الرفض';
    return 'القبول أو الرفض';
}

function Stepper({ stage }: { stage: Stage }) {
    const current = stageIndex(stage);
    return (
        <ol className="sj-steps">
            {STAGES.map((item, index) => {
                const isDecision = item.key === 'decision';
                const decided = isDecision && (stage === 'accepted' || stage === 'rejected');
                const classes = ['sj-step'];
                if (index <= current) classes.push('is-done');
                if (index === current) classes.push('is-current');
                if (decided) classes.push('is-boxed');
                if (isDecision && stage === 'accepted') classes.push('is-accepted');
                if (isDecision && stage === 'rejected') classes.push('is-rejected');
                return (
                    <li key={item.key} className={classes.join(' ')}>
                        {decided ? (
                            <span className={`sj-decision is-${stage}`}>
                                {decisionLabel(stage)}
                                {stage === 'rejected' ? <small>حظ أوفر في وظيفة أخرى</small> : null}
                            </span>
                        ) : (
                            <span className="sj-step-label">{isDecision ? decisionLabel(stage) : item.label}</span>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

export function Follow() {
    const [profile] = useProfile();
    const [apps] = useApplications();
    const [storedCode] = useCode();
    const [code, setCode] = useState('');
    const [phone, setPhone] = useState('');
    const [mode, setMode] = useState<'phone' | 'code'>('phone');
    const [result, setResult] = useState<LookupResult | null>(null);
    const [busy, setBusy] = useState(false);

    async function run() {
        setBusy(true);
        const answer = mode === 'phone'
            ? await byPhone(phone)
            : await lookup(code, {
                code: storedCode,
                name: clean(profile.name),
                applied: apps,
            });
        setResult(answer);
        setBusy(false);
    }

    return (
        <>
            <Group label="متابعة" heading>
                <Text>
                    <Paragraph>
                        اكتب رقم الموبايل اللي سجلت بيه، وهتشوف كودك وكل وظيفة قدّمت عليها وواصل تقديمك لفين — من أي موبايل، مش لازم نفس الجهاز.
                    </Paragraph>
                </Text>
                <div className="sj-form">
                    {mode === 'phone' ? (
                        <>
                            <TextField label="رقم الموبايل" value={phone} onChange={setPhone} />
                            <FileButton variant="primary" onClick={() => { void run(); }}>
                                {busy ? 'بندوّر' : 'شوف تقديماتي'}
                            </FileButton>
                            <button type="button" className="sj-link" onClick={() => { setMode('code'); setResult(null); }}>معايا الكود بدل الرقم</button>
                        </>
                    ) : (
                        <>
                            <TextField label="رقم الكود" value={code} onChange={setCode} />
                            <p className="sj-hint">مثال: K7M9XQ2T</p>
                            <FileButton variant="primary" onClick={() => { void run(); }}>
                                {busy ? 'بندوّر' : 'متابعة بالكود'}
                            </FileButton>
                            <button type="button" className="sj-link" onClick={() => { setMode('phone'); setResult(null); }}>أدخل بالموبايل بدل الكود</button>
                        </>
                    )}
                </div>
            </Group>

            {result && !result.ok ? (
                <Group label="النتيجة">
                    <Callout title="مفيش نتيجة" tone="warning">{result.message}</Callout>
                </Group>
            ) : null}

            {result && result.ok ? (
                <Group label="تقديماتك" heading>
                    <Text>
                        <Paragraph>
                            {result.code ? `كودك: ${result.code} · ` : ''}
                            {result.name ? `${result.name} — ` : ''}
                            {result.applications.length === 0
                                ? 'مفيش تقديمات على الكود ده. اتأكد إن الكود مكتوب صح، أو قدّم على وظيفة من «الوظايف» وهتلاقي تقديمك هنا.'
                                : `قدّمت على ${result.applications.length} وظيفة.`}
                        </Paragraph>
                    </Text>
                    <div className="sj-list">
                        {result.applications.map((application) => (
                            <article className="sj-card" key={application.jobId || application.title}>
                                <h3 className="sj-title">{application.title}</h3>
                                {application.company ? <p className="sj-company">{application.company}</p> : null}
                                {application.date ? <p className="sj-step-date">قدّمت يوم {application.date}</p> : null}
                                <Stepper stage={application.stage} />
                            </article>
                        ))}
                    </div>
                    <div className="sj-actions">
                        <button type="button" className="sj-link" onClick={() => go('/')}>شوف الوظايف</button>
                        <button type="button" className="sj-link" onClick={() => go('/register')}>بياناتي</button>
                    </div>
                </Group>
            ) : null}
        </>
    );
}
