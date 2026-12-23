// تثبيت التطبيق على الشاشة الرئيسية (PWA).
// كروم بيبعت حدث beforeinstallprompt لما التطبيق يبقى قابل للتثبيت، وبنلتقطه
// مرة واحدة وقت فتح الصفحة (قبل ما React يترسم) عشان زرار «ثبّت التطبيق»
// يشتغل بضغطة واحدة. لو الحدث مش موجود (آيفون أو متصفح مش داعم) بنعرض خطوتين
// مكتوبين بدل الزرار.
import React from 'react';
import { FileButton } from './kit';

type InstallEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let deferred: InstallEvent | null = null;
let installedNow = false;
const watchers = new Set<() => void>();

function notify() {
    watchers.forEach((fn) => fn());
}

// بتتنادى مرة واحدة من main.tsx قبل رسم التطبيق: الحدث بييجي بدري ومبيستناش.
export function watchInstallPrompt() {
    if (typeof window === 'undefined') return;
    window.addEventListener('beforeinstallprompt', (event) => {
        // من غير منع السلوك الافتراضي كروم بيعرض شريطه، وإحنا عايزين الزرار بتاعنا.
        event.preventDefault();
        deferred = event as InstallEvent;
        notify();
    });
    window.addEventListener('appinstalled', () => {
        deferred = null;
        installedNow = true;
        notify();
    });
}

// التطبيق مفتوح من الأيقونة (standalone) مش من تاب متصفح.
export function isStandalone() {
    if (typeof window === 'undefined') return false;
    try {
        const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
        const iosStandalone = (window.navigator as any).standalone === true;
        return Boolean(standalone || iosStandalone);
    } catch {
        return false;
    }
}

export function useInstall() {
    const [, force] = React.useState(0);
    React.useEffect(() => {
        const fn = () => force((n) => n + 1);
        watchers.add(fn);
        return () => {
            watchers.delete(fn);
        };
    }, []);
    const installed = installedNow || isStandalone();
    async function install() {
        if (!deferred) return false;
        const event = deferred;
        try {
            await event.prompt();
            const choice = await event.userChoice;
            deferred = null;
            if (choice.outcome === 'accepted') installedNow = true;
            notify();
            return choice.outcome === 'accepted';
        } catch {
            return false;
        }
    }
    return { canInstall: Boolean(deferred) && !installed, installed, install };
}

// زرار التثبيت بضغطة. مش بيظهر أصلاً لو التطبيق مش قابل للتثبيت في المتصفح ده.
export function InstallButton({ label = 'ثبّت التطبيق', variant = 'primary' }: { label?: string; variant?: string }) {
    const { canInstall, install } = useInstall();
    const [busy, setBusy] = React.useState(false);
    if (!canInstall) return null;
    return (
        <FileButton
            variant={variant}
            compact
            disabled={busy}
            onClick={async () => {
                setBusy(true);
                await install();
                setBusy(false);
            }}
        >
            {busy ? 'بنثبّت…' : label}
        </FileButton>
    );
}

// كارت «ثبّت التطبيق»: زرار بضغطة لو المتصفح بيسمح، وإلا خطوتين واضحين.
export function InstallCard() {
    const { canInstall, installed, install } = useInstall();
    const [busy, setBusy] = React.useState(false);
    const [done, setDone] = React.useState(false);
    if (installed) {
        return (
            <div className="install-card is-done">
                <b>التطبيق مثبّت على جهازك</b>
                <p>بتفتحه من الأيقونة على الشاشة الرئيسية زي أي تطبيق، من غير شريط متصفح.</p>
            </div>
        );
    }
    return (
        <div className="install-card">
            <b>ثبّت التطبيق على شاشتك</b>
            <p>يفتح بضغطة من غير ما تدوّر على اللينك، وبيفتح أوفلاين لو النت قطع.</p>
            {canInstall ? (
                <div className="sj-actions">
                    <FileButton
                        variant="primary"
                        compact
                        disabled={busy}
                        onClick={async () => {
                            setBusy(true);
                            const ok = await install();
                            setBusy(false);
                            if (ok) setDone(true);
                        }}
                    >
                        {busy ? 'بنثبّت…' : 'ثبّت التطبيق'}
                    </FileButton>
                </div>
            ) : (
                <div className="install-steps">
                    <p><b>على أندرويد (كروم):</b> افتح قائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
                    <p><b>على آيفون (سفاري):</b> اضغط زرار المشاركة ← «إضافة إلى الشاشة الرئيسية» ← «إضافة».</p>
                </div>
            )}
            {done ? <p className="install-ok">تمام — التطبيق اتثبّت.</p> : null}
        </div>
    );
}
