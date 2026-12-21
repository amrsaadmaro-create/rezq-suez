import React from 'react';

// أي خطأ في أي صفحة بيوقف عند الحد ده: بدل شاشة بيضا، المستخدم بيشوف رسالة
// مفهومة وزرار «حاول تاني». من غيره أي غلطة صغيرة كانت بتفضّي التطبيق كله.
type Props = { children: React.ReactNode; title?: string };
type State = { failed: boolean };

export class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { failed: false };
    }

    static getDerivedStateFromError(): State {
        return { failed: true };
    }

    componentDidCatch(error: Error) {
        // بنسجّل الخطأ في الكونسول عشان نقدر نتابعه، من غير ما نعرض تفاصيل للمستخدم.
        console.warn('رزق السوايسة: خطأ في الصفحة', error && error.message ? error.message : error);
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div dir="rtl" style={{ padding: '24px 18px', fontFamily: 'inherit' }}>
                <div
                    style={{
                        background: '#fff',
                        border: '1px solid #E3E7EE',
                        borderRadius: 16,
                        padding: '20px 18px',
                        boxShadow: '0 6px 18px rgba(11,37,69,.06)',
                    }}
                >
                    <h2 style={{ margin: '0 0 8px', fontSize: 19, color: '#0B2545' }}>{this.props.title || 'حصلت مشكلة في الصفحة دي'}</h2>
                    <p style={{ margin: '0 0 14px', fontSize: 15, lineHeight: '24px', color: '#41505F' }}>
                        مشكلة مؤقتة في العرض، ومش في بياناتك. جرّب تاني، ولو حصلت تاني اقفل التطبيق وافتحه من جديد.
                    </p>
                    <button
                        type="button"
                        onClick={() => this.setState({ failed: false })}
                        style={{
                            background: '#0B2545',
                            color: '#fff',
                            border: 0,
                            borderRadius: 12,
                            padding: '12px 20px',
                            fontSize: 15,
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        حاول تاني
                    </button>
                </div>
            </div>
        );
    }
}
