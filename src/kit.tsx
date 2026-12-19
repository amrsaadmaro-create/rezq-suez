// نسخة مستقلة من مكونات الواجهة، عشان التطبيق يشتغل على أي استضافة ثابتة
// (GitHub Pages) من غير منصة الملفات. نفس أسماء المكونات ونفس الشكل.
import React, { useEffect, useRef, useState } from 'react';

export function FileRouter({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

export function FileCard({ children, lang, dir }: { children: React.ReactNode; lang?: string; dir?: string }) {
    return <div className="file-card" lang={lang} dir={dir}>{children}</div>;
}

export function Header({ title, fact, count }: { title: string; fact?: string; count?: number }) {
    return (
        <header className="file-header">
            <h1 className="file-title">{title}</h1>
            {fact ? <p className="file-fact">{fact}</p> : null}
            {typeof count === 'number' ? (
                <p className="file-count">
                    <b>{count}</b> وظيفة متاحة دلوقتي
                </p>
            ) : null}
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

export function FileButton({ variant = 'secondary', compact, children, ...rest }: { variant?: string; compact?: boolean; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button type="button" className={`file-button file-button-${variant}${compact ? ' is-compact' : ''}`} {...rest}>
            {children}
        </button>
    );
}

export function ButtonLink({ href, variant = 'secondary', compact, children }: { href: string; variant?: string; compact?: boolean; children: React.ReactNode }) {
    return (
        <a className={`file-button file-button-${variant}${compact ? ' is-compact' : ''}`} href={href} target="_blank" rel="noreferrer">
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

export function ChoiceRow({ label, options, value, onChange }: { label?: string; options: { value: string; label: string }[]; value: string; onChange: (value: string) => void }) {
    return (
        <div className="file-field">
            {label ? <span className="file-label">{label}</span> : null}
            <div className="sj-chips" role="group" aria-label={label}>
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

// الحالة على الجهاز: على الاستضافة العادية بنستخدم localStorage مباشرة.
export function useLocalState<T>(key: string, initial: T): [T, (value: T) => void, { ready: boolean; message: string }] {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw) setValue(JSON.parse(raw) as T);
            setReady(true);
        } catch {
            setReady(true);
        }
    }, [key]);
    function update(next: T) {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            /* التخزين مقفول: البيانات بتفضل في الصفحة بس */
        }
    }
    return [value, update, { ready, message: '' }];
}
