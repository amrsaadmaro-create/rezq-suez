// نسخة مستقلة من مكونات الواجهة، عشان التطبيق يشتغل على أي استضافة ثابتة
// (GitHub Pages) من غير منصة الملفات. نفس أسماء المكونات ونفس الشكل.
import React, { useEffect, useRef, useState } from 'react';

export function FileRouter({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

export function FileCard({ children, lang, dir }: { children: React.ReactNode; lang?: string; dir?: string }) {
    return <div className="file-card" lang={lang} dir={dir}>{children}</div>;
}

export function Header({
    title,
    fact,
    count,
    countNote,
    onRefresh,
    refreshedLabel,
    busy,
    bell,
    refreshError,
}: {
    bell?: React.ReactNode;
    title: string;
    fact?: string;
    count?: number;
    // شرح الرقم لما يكون بعد فلتر (مثلاً «وظيفة بعد الفلتر») بدل «وظيفة متاحة».
    countNote?: string;
    onRefresh?: () => void;
    refreshedLabel?: string;
    busy?: boolean;
    refreshError?: boolean;
}) {
    // ترتيب الهيدر: اليمين (بداية السطر في RTL) = التحديث ووقته، النص = الاسم،
    // الشمال = عدد الوظايف في صندوق دهبي.
    return (
        <header className="file-header sj-hero">
            {onRefresh ? (
                <div className="sj-hero-side sj-hero-refresh">
                    <button type="button" className="file-refresh-btn" onClick={onRefresh} disabled={busy}>
                        {busy ? 'بنحدّث…' : 'تحديث'}
                    </button>
                    {refreshedLabel ? (
                        <span className={refreshError ? 'file-refresh-when is-error' : 'file-refresh-when'}>{refreshedLabel}</span>
                    ) : null}
                </div>
            ) : null}
            <div className="sj-hero-mid">
                <h1 className="file-title">{title}</h1>
                {fact ? <p className="file-fact">{fact}</p> : null}
            </div>
            <div className="sj-hero-side sj-hero-count">
                {bell}
                {typeof count === 'number' ? (
                    <span className="file-count">
                        <b>{count}</b> {countNote || 'وظيفة متاحة'}
                    </span>
                ) : null}
            </div>
        </header>
    );
}

export function Group({ label, heading, children }: { label?: string; heading?: boolean; children: React.ReactNode }) {
    return (
        <section className="file-group">
            {label ? <h2 className="file-group-label">{label}</h2> : null}
            {children}
        </section>
    );
}

export function Text({ children }: { children: React.ReactNode }) {
    return <div className="file-text">{children}</div>;
}

export function Paragraph({ children }: { children: React.ReactNode }) {
    return <p className="file-paragraph">{children}</p>;
}

export function Callout({ title, tone, children }: { title?: string; tone?: 'note' | 'warning'; children?: React.ReactNode }) {
    return (
        <div className={tone === 'warning' ? 'file-callout is-warning' : 'file-callout'}>
            {title ? <p className="file-callout-title">{title}</p> : null}
            <div className="file-callout-body">{children}</div>
        </div>
    );
}

export function Caption({ children }: { children?: React.ReactNode }) {
    return <p className="file-caption">{children}</p>;
}

export function TextField({ label, value, onChange, ...rest }: { label?: string; value: string; onChange?: (value: string) => void } & Record<string, unknown>) {
    const id = React.useId();
    return (
        <div className="file-field">
            {label ? <label className="file-label" htmlFor={id}>{label}</label> : null}
            <input id={id} value={value} onChange={(event) => onChange && onChange(event.target.value)} {...(rest as object)} />
        </div>
    );
}

// حقل بياناته مخفية بشكل نقط، وجنبه عين تفتحها وتقفلها. البيانات بتفضل محفوظة
// زي ما هي؛ العين بتغيّر طريقة العرض بس.
export function SecretField({ label, value, onChange, ...rest }: { label?: string; value: string; onChange?: (value: string) => void } & Record<string, unknown>) {
    const id = React.useId();
    const [shown, setShown] = React.useState(false);
    return (
        <div className="file-field">
            {label ? <label className="file-label" htmlFor={id}>{label}</label> : null}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                    id={id}
                    value={value}
                    type={shown ? 'text' : 'password'}
                    onChange={(event) => onChange && onChange(event.target.value)}
                    style={{ flex: 1, minWidth: 0 }}
                    {...(rest as object)}
                />
                <button
                    type="button"
                    onClick={() => setShown((current) => !current)}
                    aria-label={shown ? 'إخفاء' : 'إظهار'}
                    title={shown ? 'إخفاء' : 'إظهار'}
                    style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', color: '#0e2a44', display: 'inline-flex' }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {shown ? (
                            <>
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                            </>
                        ) : (
                            <>
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                            </>
                        )}
                    </svg>
                </button>
            </div>
        </div>
    );
}

export function FileButton({ variant = 'secondary', compact, children, ...rest }: { variant?: string; compact?: boolean; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button type="button" className={`file-button file-button-${variant}${compact ? ' is-compact' : ''}`} {...rest}>
            {children}
        </button>
    );
}

export function ButtonLink({ href, variant = 'secondary', compact, children, ...rest }: { href: string; variant?: string; compact?: boolean; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return (
        <a className={`file-button file-button-${variant}${compact ? ' is-compact' : ''}`} href={href} target="_blank" rel="noreferrer" {...rest}>
            {children}
        </a>
    );
}

export function Link({ href, children }: { href: string; children: React.ReactNode }) {
    return <a className="file-link" href={href} target="_blank" rel="noreferrer">{children}</a>;
}

export function Row({ name, value }: { name: string; value: React.ReactNode }) {
    return (
        <div className="file-row">
            <span className="file-row-name">{name}</span>
            <span className="file-row-value">{value}</span>
        </div>
    );
}

export function Rows({ children }: { children: React.ReactNode }) {
    return <div className="file-rows">{children}</div>;
}

export function Facts({ items }: { items: { label: string; value: React.ReactNode }[] }) {
    return (
        <dl className="file-facts">
            {items.map((item) => (
                <div className="file-fact-row" key={item.label}>
                    <dt className="sj-k">{item.label}</dt>
                    <dd className="sj-v">{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
    return (
        <ul className="file-bullets">
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
    );
}

export function ChoiceRow({ label, options, value, onChange, twoColumns }: { label?: string; options: { value: string; label: string }[]; value: string; onChange: (value: string) => void; twoColumns?: boolean }) {
    return (
        <div className="file-field">
            {label ? <span className="file-label">{label}</span> : null}
            <div className={twoColumns ? 'sj-chips sj-choice two-col' : 'sj-chips'} role="group" aria-label={label}>
                {options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={value === option.value}
                        className={value === option.value ? 'sj-chip is-on' : 'sj-chip'}
                        onClick={() => onChange(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
    const [done, setDone] = useState(false);
    const timer = useRef<number | null>(null);
    useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setDone(true);
            timer.current = window.setTimeout(() => setDone(false), 2500);
        } catch {
            setDone(false);
        }
    }
    return (
        <button type="button" className="file-button file-button-secondary" onClick={() => { void copy(); }}>
            {done ? 'اتنسخ' : label}
        </button>
    );
}

// البيانات المحفوظة على الجهاز ممكن تكون من نسخة قديمة من التطبيق أو ناقصة،
// فبنصلّحها بدل ما نرميها: أي مفتاح ناقص أو نوعه غلط بياخد القيمة الافتراضية،
// والباقي بيفضل زي ما هو. من غير ده أي حالة قديمة كانت بتوقّع الصفحة كلها.
function repairStored<T>(initial: T, parsed: unknown): T {
    if (Array.isArray(initial)) return (Array.isArray(parsed) ? parsed : initial) as T;
    const isPlain = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (isPlain(initial) && isPlain(parsed)) {
        const out: Record<string, unknown> = { ...(parsed as Record<string, unknown>) };
        for (const key of Object.keys(initial as Record<string, unknown>)) {
            const def = (initial as Record<string, unknown>)[key];
            const got = out[key];
            if (Array.isArray(def)) {
                if (!Array.isArray(got)) out[key] = def;
            } else if (isPlain(def)) {
                if (!isPlain(got)) out[key] = def;
            } else if (got === undefined || typeof got !== typeof def) {
                out[key] = def;
            }
        }
        return out as T;
    }
    if (parsed === undefined || parsed === null || typeof parsed !== typeof initial) return initial;
    return parsed as T;
}

// الحالة على الجهاز: على الاستضافة العادية بنستخدم localStorage مباشرة.
export function useLocalState<T>(key: string, initial: T): [T, (value: T) => void, { ready: boolean; message: string }] {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw) setValue(repairStored(initial, JSON.parse(raw)));
            setReady(true);
        } catch {
            setReady(true);
        }
    }, [key]);
    // نفس المفتاح بيتقرا في أكتر من مكان (زي الوضع الليلي في القائمة والهيدر)،
    // فاللي بيتغيّر في مكان لازم يبان في التاني على طول من غير ما نعمل ريلود.
    useEffect(() => {
        function onChange(event: Event) {
            const detail = (event as CustomEvent<{ key: string }>).detail;
            if (!detail || detail.key !== key) return;
            try {
                const raw = window.localStorage.getItem(key);
                if (raw) setValue(repairStored(initial, JSON.parse(raw)));
            } catch {
                /* ignore */
            }
        }
        window.addEventListener('rezq-local-change', onChange);
        return () => window.removeEventListener('rezq-local-change', onChange);
    }, [key]);

    function update(next: T) {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            /* التخزين مقفول: البيانات بتفضل في الصفحة بس */
        }
        try {
            window.dispatchEvent(new CustomEvent('rezq-local-change', { detail: { key } }));
        } catch {
            /* ignore */
        }
    }
    return [value, update, { ready, message: '' }];
}


// شريط «رجوع» موحّد في أول كل صفحة داخلية: بيرجع للصفحة اللي قبلها فعلًا،
// ولو مفيش تاريخ بيرجع للرئيسية. الشكل واحد في كل الصفحات.
export function BackBar({ label = 'رجوع', onBack }: { label?: string; onBack?: () => void }) {
    function back() {
        if (onBack) {
            onBack();
            return;
        }
        try {
            if (window.history.length > 1) {
                window.history.back();
                return;
            }
        } catch {
            /* ignore */
        }
        try {
            window.dispatchEvent(new CustomEvent('sj:navigate', { detail: '/' }));
        } catch {
            /* ignore */
        }
    }
    return (
        <div className="back-bar">
            <button type="button" className="back-btn" onClick={back}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                </svg>
                <span>{label}</span>
            </button>
        </div>
    );
}
