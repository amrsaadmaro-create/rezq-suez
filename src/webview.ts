// المتصفحات اللي بتفتح من جوه تطبيق تاني (فيسبوك، إنستجرام، تيك توك) بتمسح
// البيانات المخزنة على الجهاز لما المستخدم يقفل التطبيق. اللي بيسجل من هناك
// بيرجع يلاقي نفسه من الأول، وده اللي بيخلي الناس تقول «سجلت ومش قادر أدخل».
// فبنقولها له بصراحة، ونعطيه زرار ينسخ لينك التطبيق ويفتحه في متصفح حقيقي.

export function inAppBrowser(): string {
    if (typeof navigator === 'undefined') return '';
    const ua = navigator.userAgent || '';
    if (/Instagram/i.test(ua)) return 'إنستجرام';
    if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'فيسبوك';
    if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return 'تيك توك';
    if (/Twitter/i.test(ua)) return 'إكس';
    if (/Snapchat/i.test(ua)) return 'سناب شات';
    return '';
}

// لينك التطبيق نفسه، عشان المستخدم يفتحه بره المتصفح الداخلي.
export function appLink() {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}`;
}
