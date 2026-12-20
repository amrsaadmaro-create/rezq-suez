import React, { useState } from 'react';
import { FileButton, useLocalState } from './kit';

// شاشة تعريف بتظهر أول مرة بس: تلات خطوات، كل خطوة عنوان كبير وفقرة قصيرة
// وكارت محتوى، وزرارين تحت ورقم الخطوة، وزرار تخطي.
const KEY = 'rezq.onboarded.v1';

type Step = {
    title: string;
    lead: string;
    card: React.ReactNode;
    bell?: boolean;
};

const STEPS: Step[] = [
    {
        title: 'متنساش تفعّل الإشعارات عشان يوصلك كل جديد',
        lead: 'عشان توصلك وظيفة جديدة في مجالك، وأول ما يتغير حال تقديمك.',
        bell: true,
        card: <NotificationChoices />,
    },
    {
        title: 'تتبّع تقديماتك بالكود',
        lead: 'كل تسجيل بياخد كود قصير، وبيه تتابع كل تقديماتك من أي موبايل — من غير ما تفتكر باسورد.',
        card: (
            <ul className="on-list">
                <li>الكود بيظهر بعد التسجيل وبيفضل معاك</li>
                <li>تكتب رقم موبايلك وتشوف كل تقديم وحالته</li>
                <li>مش لازم نفس الجهاز اللي سجلت منه</li>
            </ul>
        ),
    },
    {
        title: 'سجّل وقدّم في دقيقة',
        lead: 'بياناتك بتتكتب مرة واحدة، وبعدها التقديم على أي وظيفة خطوتين بس.',
        card: (
            <ul className="on-list">
                <li>بياناتك وسيرتك مرة واحدة</li>
                <li>افتح الوظيفة ودوس «قدّم من التطبيق»</li>
                <li>ابعت الرسالة الجاهزة للشركة وسجّل إنك قدمت</li>
            </ul>
        ),
    },
];


// خانتين اختيار بسيطة لتفعيل الإشعارات، والاختيار بيتحفظ على الجهاز.
function NotificationChoices() {
    const [newJobs, setNewJobs] = useLocalState<boolean>('rezq.notify.jobs.v1', true);
    const [statusChanges, setStatusChanges] = useLocalState<boolean>('rezq.notify.status.v1', true);
    return (
        <div className="on-choices">
            <label className="on-choice">
                <input type="checkbox" checked={newJobs} onChange={(event) => setNewJobs(event.target.checked)} />
                <span>
                    <b>وظايف جديدة في مجالي</b>
                    <em>هنبلّغك أول ما تنزل وظيفة تناسب مجالك ومنطقتك.</em>
                </span>
            </label>
            <label className="on-choice">
                <input type="checkbox" checked={statusChanges} onChange={(event) => setStatusChanges(event.target.checked)} />
                <span>
                    <b>تغيّر حالة تقديماتي</b>
                    <em>لما شركة تشوف ملفك أو تقبلك أو ترفضك.</em>
                </span>
            </label>
            <p className="on-fine">تقدر توقفهم أو تعدّلهم في أي وقت من «القائمة» ← «إعدادات الإشعارات».</p>
        </div>
    );
}

export function Onboarding() {
    const [done, setDone] = useLocalState<boolean>(KEY, false);
    const [step, setStep] = useState(0);
    const [closed, setClosed] = useState(false);

    if (done || closed) return null;

    const current = STEPS[step];
    const last = step === STEPS.length - 1;

    function finish() {
        setDone(true);
        setClosed(true);
    }

    return (
        <div className="on-overlay" role="dialog" aria-modal="true" aria-label="تعريف التطبيق">
            <div className="on-sheet">
                <div className="on-top">
                    <button type="button" className="on-close" aria-label="تخطي" onClick={finish}>×</button>
                    <span className="on-step" dir="ltr">{step + 1} / {STEPS.length}</span>
                </div>
                {current.bell ? (
                    <div className="on-bell" aria-hidden="true">
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" />
                            <path d="M10.3 19a2 2 0 0 0 3.4 0" />
                        </svg>
                    </div>
                ) : null}
                <h2 className="on-title">{current.title}</h2>
                <p className="on-lead">{current.lead}</p>
                <div className="on-card">{current.card}</div>
                <div className="on-actions">
                    <FileButton
                        variant="secondary"
                        onClick={() => (step === 0 ? finish() : setStep(step - 1))}
                    >
                        {step === 0 ? 'تخطي' : 'السابق'}
                    </FileButton>
                    <FileButton variant="primary" onClick={() => (last ? finish() : setStep(step + 1))}>
                        {last ? 'يلا نبدأ' : 'التالي'}
                    </FileButton>
                </div>
            </div>
        </div>
    );
}
