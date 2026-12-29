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
        { label: 'سياسة الخصوصية', action: () => nav('/privacy') },
        { label: 'أرقام التطبيق', action: () => nav('/app-stats') },
        { label: 'عن التطبيق', action: () => onInfo('عن التطبيق', 'رزق السوايسة: وظايف السويس في مكان واحد. التطبيق بيعرض الإعلانات ويرشّح لك حسب مؤهلاتك، ومش بيبعت بياناتك لأي حد. البيانات بتتحفظ على جهازك، وفيه عدّاد زيارات مجمّع من غير بيانات شخصية.') },
        { label: 'تقييم التطبيق', action: () => { onClose(); setTimeout(() => { const el = document.querySelector('.sj-rate'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 150); } },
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
