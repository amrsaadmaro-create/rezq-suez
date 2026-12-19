// التنقل جوه التطبيق: الصفحة المستضافة بترجع خطأ لو اتفتح مسار فرعي، فكل
// التنقل بيحصل جوه الصفحة نفسها من غير تحميل جديد.
export const NAV_EVENT = 'sj:navigate';

export function go(path: string) {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: path }));
}
