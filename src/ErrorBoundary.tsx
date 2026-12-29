import React from 'react';

// أي خطأ في أي صفحة بيوقف عند الحد ده: بدل شاشة بيضا، المستخدم بيشوف رسالة
// مفهومة وزرار «حاول تاني». من غيره أي غلطة صغيرة كانت بتفضّي التطبيق كله.
type Props = {
    children: React.ReactNode;
    title?: string;
    // بديل جاهز بيتعرض بدل رسالة الخطأ العامة (زي بيانات الوظيفة الأساسية).
    fallback?: React.ReactNode;
};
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
        // لو فيه بديل جاهز (بيانات الوظيفة) بنعرضه بدل الشاشة العامة.
        if (this.props.fallback) {
            return (
                <div dir="rtl" style={{ fontFamily: 'inherit' }}>
                    <div
                        style={{
                            margin: '0 0 12px',
                            background: '#FFF7E6',
                            border: '1px solid #F0D9A8',
                            borderRadius: 12,
                            padding: '10px 12px',
                            fontSize: 13,
                            lineHeight: '20px',
                            color: '#7A4E00',
                        }}
                    >
                        حصلت مشكلة في عرض جزء من الصفحة دي. البيانات الأساسية للوظيفة تحت زي ما هي، وجرّب تحديث الصفحة لو حاجة ناقصة.
                    </div>
                    {this.props.fallback}
                    <div style={{ padding: '12px 0' }}>
                        <button
                            type="button"
                            onClick={() => this.setState({ failed: false })}
                            style={{
                                background: '#0B2545',
                                color: '#fff',
                                border: 0,
                                borderRadius: 12,
                                padding: '10px 18px',
                                fontSize: 14,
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

// حد صامت: لو جزء من الصفحة وقع، بنحاول نعيد تركيبه مرتين من غير أي رسالة،
// ولو فضل واقع بنعرض البديل الهادئ (بيانات الوظيفة الأساسية) من غير باند
// خطأ ولا كلام يقلق المستخدم.
export class QuietBoundary extends React.Component<{ children: React.ReactNode; fallback?: React.ReactNode }, { failed: boolean; attempt: number }> {
    constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
        super(props);
        this.state = { failed: false, attempt: 0 };
    }

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error: Error) {
        console.warn('رزق السوايسة: خطأ صامت', error && error.message ? error.message : error);
        if (this.state.attempt < 2) {
            window.setTimeout(() => {
                this.setState((prev) => ({ failed: false, attempt: prev.attempt + 1 }));
            }, 250);
        }
    }

    render() {
        if (this.state.failed) {
            return this.state.attempt >= 2 ? <React.Fragment>{this.props.fallback || null}</React.Fragment> : null;
        }
        return <React.Fragment key={this.state.attempt}>{this.props.children}</React.Fragment>;
    }
}
