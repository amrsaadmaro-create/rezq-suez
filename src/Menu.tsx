import React from 'react';
import { go } from './nav';
import { useLocalState } from './kit';

// شيت «القائمة»: سطور بسيطة بخط كبير، من غير أيقونات ولا زحمة، وسطر فاصل رفيع.
type Row = { label: string; action: () => void; hint?: string };

export function Menu({ open, onClose, onInfo }: { open: boolean; onClose: () => void; onInfo: (title: string, body: string) => void }) {
    const [dark, setDark] = useLocalState<boolean>('rezq.dark.v1', false);

    if (!open) return null;

    function nav(path: string) {
        onClose();
        go(path);
    }

    const pages: Row[] = [
        { label: 'بياناتي', action: () => nav('/register') },
        { label: 'سيرتي', action: () => nav('/cv') },
        { label: 'للشركات', action: () => nav('/employer') },
        { label: 'متابعة تقديماتي', action: () => nav('/follow') },
        { label: 'شكوى', action: () => nav('/complaint') },
    ];

    const app: Row[] = [
        { label: 'إعدادات الإشعارات', action: () => onInfo('إعدادات الإشعارات', 'الإشعارات بتتظبط من شاشة التعريف أول مرة، وتقدر توقفها أو ترجّعها في أي وقت.') },
        { label: dark ? 'الوضع الداكن: مفتوح' : 'الوضع الداكن', action: () => setDark(!dark) },
        { label: 'ثبّت التطبيق', action: () => onInfo('ثبّت التطبيق', 'من كروم: القائمة (⋮) ← «إضافة إلى الشاشة الرئيسية». من سفاري: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية».') },
        { label: 'إزاي تقدّم', action: () => onInfo('إزاي تقدّم', 'سجّل بياناتك مرة واحدة، افتح الوظيفة، دوس «قدّم من التطبيق»، وابعت الرسالة الجاهزة للشركة.') },
        { label: 'الأمان', action: () => onInfo('الأمان', 'بياناتك بتتحفظ على جهازك، ورقمك مش بيظهر لأي حد غير لو أنت وافقت. بنسجّل التقديم في كشف التسجيلات عشان تقدر تتابعه.') },
        { label: 'أسئلة شائعة', action: () => onInfo('أسئلة شائعة', 'مفيش وظيفة مخترعة: كل وظيفة متأكدة من إعلانها الأصلي. الراتب «غير مذكور» معناه إن الإعلان نفسه مفيهوش رقم.') },
        { label: 'تواصل معنا', action: () => onInfo('تواصل معنا', 'اكتب لنا من تاب «شكوى» وهنرجع لك على نفس الرقم اللي تسجّل بيه.') },
        { label: 'سياسة الخصوصية', action: () => onInfo('سياسة الخصوصية', 'بياناتك بتستخدم للتقديم على الوظايف بس. مش بنبيعها ولا بنشاركها مع أي شركة من غير موافقتك الصريحة.') },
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
