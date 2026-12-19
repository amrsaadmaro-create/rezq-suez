import React, { useState } from 'react';
import { Callout, Caption, FileButton, Group, Paragraph, Text, TextField } from './kit';
import { postToInbox, stampRef } from './send';
import { clean, dateTimeText, phoneDigits } from './store';
import { go } from './nav';

// شكوى أو اقتراح: بيتاخد من غير تسجيل. النوع والرسالة بس المطلوبين، والاسم
// والموبايل اختياريين عشان نقدر نرد على صاحب الشكوى لو حب.
const TYPES = ['شكوى', 'اقتراح'];

export function Complaint() {
    const [kind, setKind] = useState('شكوى');
    const [message, setMessage] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
    const [error, setError] = useState('');
    const [note, setNote] = useState('');

    async function submit() {
        const text = clean(message);
        if (text.length < 5) {
            setError('اكتب الشكوى أو الاقتراح في المربع الأول.');
            return;
        }
        const digits = phoneDigits(phone);
        if (digits && !/^01[0125]\d{8}$/.test(digits)) {
            setError('رقم الموبايل مش مكتوب صح. اكتبه يبدأ بـ 01 و11 رقم، أو سِيبه فاضي.');
            return;
        }
        setError('');
        setState('sending');
        const at = new Date();
        const ref = stampRef('RZ-MSG', digits || 'note', at);
        const result = await postToInbox(
            {
                'المرجع': ref,
                'النوع': kind,
                'الرسالة': text,
                'الاسم': clean(name),
                'الموبايل': digits,
                'التاريخ': dateTimeText(at),
            },
            `شكوى أو اقتراح رزق السوايسة — ${ref}`,
        );
        setNote(result.message);
        setState(result.ok ? 'sent' : 'failed');
    }

    if (state === 'sent' || state === 'failed') {
        return (
            <Group label="تم" heading>
                <Callout
                    title={state === 'sent' ? 'وصلت' : 'مابعتتش لوحده'}
                    tone={state === 'failed' ? 'warning' : 'note'}
                >
                    {state === 'sent'
                        ? (kind === 'اقتراح' ? 'شكرًا، اقتراحك وصل لإدارة التطبيق وهنراجعه.' : 'شكرًا، شكوتك وصلت لإدارة التطبيق وهنراجعها.')
                        : 'الإرسال مارجعش تأكيد، فمش بنقول إنها وصلت. جرّب تبعتها تاني، أو اكتب لنا على نفس إيميل التطبيق.'}
                    {state === 'failed' && note ? ` (${note})` : ''}
                </Callout>
                <div className="sj-form">
                    <FileButton variant="secondary" compact onClick={() => { setState('idle'); }}>اكتب رسالة تانية</FileButton>
                </div>
                <div className="sj-actions">
                    <button type="button" className="sj-link" onClick={() => go('/')}>رجوع للوظايف</button>
                </div>
            </Group>
        );
    }

    return (
        <Group label="شكوى أو اقتراح" heading>
            <Text>
                <Paragraph>
                    لو فيه وظيفة غلط، أو إعلان اتقفل، أو حاجة في التطبيق مش شغالة، اكتبها هنا. كل رسالة بتوصل لإدارة التطبيق.
                </Paragraph>
            </Text>
            <div className="sj-form">
                <div className="sj-field">
                    <span className="sj-label">نوع الرسالة</span>
                    <div className="sj-chips" role="group" aria-label="نوع الرسالة">
                        {TYPES.map((option) => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={kind === option}
                                className={kind === option ? 'sj-chip is-on' : 'sj-chip'}
                                onClick={() => setKind(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="sj-field">
                    <span className="sj-label">الرسالة</span>
                    <textarea
                        className="sj-textarea"
                        rows={5}
                        value={message}
                        onChange={(event) => { setMessage(event.target.value); setError(''); }}
                        aria-label="الرسالة"
                    />
                </div>
                <TextField label="الاسم (اختياري)" value={name} onChange={setName} />
                <TextField label="رقم الموبايل (اختياري)" value={phone} onChange={setPhone} />
                {error ? <Caption>{error}</Caption> : null}
                <FileButton variant="primary" onClick={() => { void submit(); }}>
                    {state === 'sending' ? 'بنبعت' : 'ابعت'}
                </FileButton>
            </div>
        </Group>
    );
}
