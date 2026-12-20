// أيقونات المجالات: رسم خط بسيط بنفس العائلة (24×24، خط 1.7، أطراف مدورة)
// عشان تبان واضحة على الموبايل مهما صغرت.
type IconProps = { size?: number };

const base = (size: number) => ({
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
});

function Wheel({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="2.4" />
            <path d="M12 9.6V3.6M9.9 13.2 4.8 16.2M14.1 13.2 19.2 16.2" />
        </svg>
    );
}

function Tray({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M8 4.2h4.6v5.4H8z" />
            <path d="M10.3 9.6v2.2M8.6 11.8h3.4" />
            <path d="M3.4 16.4h17.2l-1.6 3.2H5z" />
        </svg>
    );
}

function GuardCap({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M6.4 13.6V9.8a5.6 5.6 0 0 1 11.2 0v3.8" />
            <path d="M4.2 13.6h15.6" />
            <path d="M12 4.6v3" />
        </svg>
    );
}

function Calculator({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <rect x="5.4" y="3.2" width="13.2" height="17.6" rx="2.2" />
            <path d="M8.6 7.4h6.8" />
            <path d="M9 12h.01M12 12h.01M15 12h.01M9 15.6h.01M12 15.6h.01M15 15.6h.01M9 18.4h.01M12 18.4h.01M15 18.4h.01" />
        </svg>
    );
}

function Wrench({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M14.6 3.6a4.6 4.6 0 0 0-4 6.9L4.2 17v2.8h2.8l6.5-6.4a4.6 4.6 0 0 0 6.9-4l-3 1.6-2.4-1.4-.6-2.7z" />
        </svg>
    );
}

function Box({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M12 3.2 20.2 7.6v8.8L12 20.8 3.8 16.4V7.6z" />
            <path d="M3.8 7.6 12 12l8.2-4.4M12 12v8.8" />
        </svg>
    );
}

function Tag({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M11.2 3.4H20v8.8l-8.4 8.4-8.8-8.8z" />
            <circle cx="16" cy="7.4" r="1.3" />
        </svg>
    );
}

function Cross({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M9.6 3.4h4.8v6.2h6.2v4.8h-6.2v6.2H9.6v-6.2H3.4V9.6h6.2z" />
        </svg>
    );
}

function Gear({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <circle cx="12" cy="12" r="3.2" />
            <path d="M12 2.8v2.6M12 18.6v2.6M4.5 12H2M22 12h-2.5M6.3 6.3 4.5 4.5M19.5 19.5l-1.8-1.8M17.7 6.3l1.8-1.8M4.5 19.5l1.8-1.8" />
        </svg>
    );
}

function Factory({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M3.4 20.4V9.8l5 3V9.8l5 3V6.2h7.2v14.2z" />
            <path d="M7 17h1.6M11 17h1.6M15 17h1.6" />
        </svg>
    );
}

function Helmet({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M4.4 15.2a7.6 7.6 0 0 1 15.2 0" />
            <path d="M2.8 15.2h18.4v2.4H2.8z" />
            <path d="M10.4 7.9v6.6M13.6 7.9v6.6" />
        </svg>
    );
}

function Magnifier({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <circle cx="10.6" cy="10.6" r="6.4" />
            <path d="M15.4 15.4 20.6 20.6" />
            <path d="M7.9 10.6l1.9 1.9 3.4-3.6" />
        </svg>
    );
}

function Cart({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M2.8 4.2h2.6l2.4 10.4h9.6l2-7.4H6.2" />
            <circle cx="9.4" cy="18.6" r="1.5" />
            <circle cx="16.6" cy="18.6" r="1.5" />
        </svg>
    );
}

function Book({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M4 4.4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v13.2h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4z" />
            <path d="M12 5.4v13.2" />
        </svg>
    );
}

function People({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <circle cx="9" cy="8.2" r="3" />
            <path d="M3.6 20a5.4 5.4 0 0 1 10.8 0" />
            <path d="M15.6 6.2a3 3 0 0 1 0 5.6M17.2 20a5.6 5.6 0 0 0-2-4.3" />
        </svg>
    );
}

function Monitor({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <rect x="3" y="4.4" width="18" height="12" rx="1.8" />
            <path d="M9.4 20h5.2M12 16.4V20" />
        </svg>
    );
}

function Trowel({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M4.2 4.2h7.2l3 3-7.2 7.2-3-3z" />
            <path d="M12.6 12.6 19.8 19.8" />
        </svg>
    );
}

function Needle({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M20.2 3.8 9.4 14.6" />
            <path d="M9.4 14.6a2.6 2.6 0 1 1-3.7 3.7 2.6 2.6 0 0 1 3.7-3.7z" />
            <path d="M4.2 20.2c2.4.4 4-.6 4.6-2.4" />
        </svg>
    );
}

function Hammer({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <path d="M13.4 3.6 9.6 7.4l3 3 3.8-3.8z" />
            <path d="M11.2 8.6 4 15.8 6.8 18.6 14 11.4" />
        </svg>
    );
}

function Briefcase({ size = 18 }: IconProps) {
    return (
        <svg {...base(size)}>
            <rect x="3" y="7.4" width="18" height="12.4" rx="2" />
            <path d="M9 7.4V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5.6v1.8" />
            <path d="M3 12.4h18" />
        </svg>
    );
}

const BY_CATEGORY: Record<string, (props: IconProps) => JSX.Element> = {
    'قيادة وتوصيل': Wheel,
    'ضيافة ومطاعم': Tray,
    'أمن': GuardCap,
    'محاسبة ومالية': Calculator,
    'فني': Wrench,
    'لوجستيات وتخليص': Box,
    'مبيعات': Tag,
    'صحة': Cross,
    'هندسة': Gear,
    'إنتاج وتشغيل': Factory,
    'سلامة وصحة مهنية': Helmet,
    'جودة': Magnifier,
    'مشتريات ومخازن': Cart,
    'تعليم': Book,
    'موارد بشرية': People,
    'برمجة وشبكات': Monitor,
    'مقاولات': Trowel,
    'خياطة وغزل': Needle,
    'حرف وصناعة': Hammer,
};

export function FieldIcon({ category, size }: { category: string; size?: number }) {
    const Icon = BY_CATEGORY[String(category || '').trim()] || Briefcase;
    return <Icon size={size} />;
}
