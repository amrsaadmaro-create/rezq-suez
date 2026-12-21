import React from 'react';
import { go } from './nav';
import { useLocalState } from './kit';

// شيت «القائمة»: سطور بسيطة بخط كبير، من غير أيقونات ولا زحمة، وسطر فاصل رفيع.
type Row = { label: string; action: () => void; hint?: string };

export function Menu({ open, onClose, onInfo, onNotifs, onQr }: { open: boolean; onClose: () => void; onInfo: (title: string, body: string) => void; onNotifs: () => void; onQr?: () => void }) {
    const [dark, setDark] = useLocalState<boolean>('rezq.dark.v1', false);

    if (!open) return null;

    function nav(path: string) {
        onClose();
        go(path);
    }

    const pages: Row[] = [
        { label: 'بياناتي', action: () => nav('/fit') },
        { label: 'سيرتي الذاتية', action: () => nav('/cv') },
        { label: 'للشركات', action: () => nav('/employer') },
        { label: 'شكوى', action: () => nav('/complaint') },
    ];

    const app: Row[] = [
        { label: 'الإشعارات', action: onNotifs },
        { label: 'إعدادات الإشعارات', action: () => nav('/notif-settings') },
        { label: dark ? 'الوضع الداكن: مفتوح' : 'الوضع الداكن', action: () => setDark(!dark) },
        { label: 'ثبّت التطبيق', action: () => nav('/install') },
        { label: 'كارت QR للتطبيق', action: () => { onClose(); if (onQr) onQr(); } },
        { label: 'إزاي تقدّم', action: () => onInfo('إزاي تقدّم', 'سجّل بياناتك مرة واحدة، افتح الوظيفة، وشوف المصدر وطريقة التواصل اللي في الإعلان (واتساب أو تليفون أو إيميل أو لينك الإعلان). التطبيق بيعرض الإعلان ويرشّح لك، ومش بيبعت بياناتك لأي حد.') },
        { label: 'الأمان', action: () => onInfo('الأمان', 'بياناتك وسيرتك بيتحفظوا على جهازك بس. مفيش رفع لأي سيرفر، ومفيش إرسال لأي شركة غير لما تدوس انت بنفسك.') },
        { label: 'أسئلة شائعة', action: () => nav('/faq') },
        { label: 'تواصل معنا', action: () => nav('/contact') },
        { label: 'سياسة الخصوصية', action: () => nav('/privacy') },
        { label: 'المساعدة', action: () => onInfo('المساعدة', 'لو حصلت مشكلة في التسجيل أو التقديم، ابعتلنا من «شكوى» واكتب رقم موبايلك.') },
    ];

    return (
        <div className="menu-overlay" role="dialog" aria-modal="true" aria-label="القائمة" onClick={onClose}>
            <div className="menu-sheet" onClick={(event) => event.stopPropagation()}>
                <div className="menu-grab" aria-hidden="true" />
                <p className="menu-group">صفحاتك</p>
                {pages.map((row) => (
                    <button key={row.label} type="button" className="menu-row" onClick={row.action}>{row.label}</button>
                ))}
                <p className="menu-group">التطبيق</p>
                {app.map((row) => (
                    <button key={row.label} type="button" className="menu-row" onClick={row.action}>{row.label}</button>
                ))}
                <button type="button" className="menu-close" onClick={onClose}>إغلاق</button>
            </div>
        </div>
    );
}
