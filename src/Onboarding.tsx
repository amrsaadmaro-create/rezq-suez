import React, { useState } from 'react';
import { FileButton } from './kit';
import { useLocalState } from './kit';

// شاشة تعريف بتظهر أول مرة بس: تلات خطوات، كل خطوة عنوان كبير وفقرة قصيرة
// وكارت محتوى، وزرارين تحت ورقم الخطوة، وزرار تخطي.
const KEY = 'rezq.onboarded.v1';

type Step = {
    title: string;
    lead: string;
    card: React.ReactNode;
};

const STEPS: Step[] = [
    {
        title: 'الإشعارات والتنبيهات',
        lead: 'هنبلّغك أول ما تنزل وظيفة في مجالك أو منطقتك، وأول ما يتغير حال تقديمك.',
        card: (
            <ul className="on-list">
                <li>وظيفة جديدة في مجالك أو منطقتك</li>
                <li>تقديمك اتشاف أو اتقبل أو اترفض</li>
                <li>رد الشركة عليك</li>
            </ul>
        ),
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
                    <span className="on-step">{step + 1} / {STEPS.length}</span>
                </div>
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
