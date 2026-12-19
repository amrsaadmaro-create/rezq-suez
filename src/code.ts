import { useLocalState } from './kit';
import { toEnglishDigits } from './store';

// رقم الكود: بيتولّد على جهاز الشخص أول ما يسجّل، وبيفضل معاه عشان يرجع
// يتابع تقديماته. ٨ خانات، حروف وأرقام مخلوطة، من غير أي حرف بادئ ثابت.
// الحروف والأرقام المستبعدة: 0 و O و 1 و I و L، عشان مايتلخبطوش في الكتابة.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const LENGTH = 8;

// سحب عشوائي من غير تحيّز: بنرفض أي قيمة فوق أكبر مضاعف للأبجدية،
// بدل ما ناخد الباقي (% ) اللي بيميل ناحية أول الأبجدية.
function randomIndexes(count: number) {
    const limit = Math.floor(4294967296 / ALPHABET.length) * ALPHABET.length;
    const out: number[] = [];
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const buffer = new Uint32Array(count * 2);
        while (out.length < count) {
            crypto.getRandomValues(buffer);
            for (let i = 0; i < buffer.length && out.length < count; i += 1) {
                if (buffer[i] < limit) out.push(buffer[i] % ALPHABET.length);
            }
        }
        return out;
    }
    while (out.length < count) out.push(Math.floor(Math.random() * ALPHABET.length));
    return out;
}

export function newCode() {
    return randomIndexes(LENGTH)
        .map((index) => ALPHABET[index])
        .join('');
}

// المقارنة من غير شرطات ولا حروف صغيرة، والأرقام العربية بتتحوّل لوحدها.
// الأكواد القديمة اللي كانت بتبدأ بـ RZ- بتفضل شغالة زي ما هي.
export function normalizeCode(value: string) {
    return toEnglishDigits(String(value || '')).toUpperCase().replace(/[^0-9A-Z]/g, '');
}

export function sameCode(a: string, b: string) {
    const first = normalizeCode(a);
    return Boolean(first) && first === normalizeCode(b);
}

export function useCode() {
    return useLocalState<string>('rezq.code.v1', '');
}
