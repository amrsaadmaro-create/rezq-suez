import React, { useState } from 'react';
import { postToInbox } from './send';
import { useCode } from './code';
import { dateTimeText } from './store';
import { go } from './nav';

// تقييم التطبيق من 1 لـ 5: سطر واحد بس في آخر الشاشة، نجمة تتضغط فتتسجل.
// لو التقييم وحش، بيظهر جنبه زرار الشكوى على طول من غير أي نافذة.
const STARS = [1, 2, 3, 4, 5];

export function Rating() {
    const [code] = useCode();
    const [picked, setPicked] = useState(0);
    const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

    async function rate(value: number) {
        if (state === 'sending') return;
        setPicked(value);
        setState('sending');
        const result = await postToInbox(
            {
                'النوع': 'تقييم التطبيق',
                'التقييم': `${value} من 5`,
                'رقم الكود': code || '',
                'التاريخ': dateTimeText(new Date()),
            },
            `تقييم رزق السوايسة — ${value} من 5`,
        );
        setState(result.ok ? 'sent' : 'failed');
    }

    return (
        <div className="sj-rate">
            <div className="sj-rate-row">
                <span className="sj-rate-label">قيّم التطبيق</span>
                <span className="sj-stars" role="group" aria-label="تقييم التطبيق من 5">
                    {STARS.map((value) => (
                        <button
                            key={value}
                            type="button"
                            className={picked >= value ? 'sj-star is-on' : 'sj-star'}
                            aria-pressed={picked === value}
                            aria-label={`${value} من 5`}
                            onClick={() => { void rate(value); }}
                        >
                            {picked >= value ? '★' : '☆'}
                        </button>
                    ))}
                </span>
            </div>
            {state === 'sent' || state === 'failed' ? (
                <p className="sj-rate-note">
                    {state === 'sent' ? 'شكرًا لتقييمك.' : 'التقييم مابعتش. جرّب تاني.'}
                    {state === 'sent' && picked <= 2 ? (
                        <button type="button" className="sj-link" onClick={() => go('/complaint')}>قولنا المشكلة</button>
                    ) : null}
                </p>
            ) : null}
        </div>
    );
}
