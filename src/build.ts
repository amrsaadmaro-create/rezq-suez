// بصمة النسخة اللي المستخدم شغال عليها. نفس الرقم اللي في sw.js وملف
// build.json، عشان أي حد يقول «لسه شايف القديم» نعرف في ثانية هو على أنهي نسخة.
declare const __BUILD__: string;

export const BUILD = typeof __BUILD__ === 'string' && __BUILD__ ? __BUILD__ : 'dev';

// بيقارن النسخة اللي محمّلة باللي على السيرفر. بيرجع رقم النسخة الجديدة لو
// فيه فرق، وإلا null. أي فشل شبكة بيتعامل كـ«مفيش جديد» عشان ما نزعجش المستخدم.
export async function checkBuild(): Promise<string | null> {
    try {
        const res = await fetch(`./build.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return null;
        const data = await res.json();
        const remote = String(data && data.build ? data.build : '');
        if (!remote || remote === BUILD) return null;
        return remote;
    } catch {
        return null;
    }
}

// إعادة تحميل بتجيب النسخة الجديدة من الشبكة، مش من الكاش.
export function reloadNow() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('v', String(Date.now()));
        window.location.replace(url.toString());
    } catch {
        window.location.reload();
    }
}
