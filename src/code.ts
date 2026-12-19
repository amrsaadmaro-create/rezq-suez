import { useLocalState } from './kit';
import { toEnglishDigits } from './store';

// رقم الكود: بيتولّد على جهاز الشخص أول ما يسجّل، وبيفضل معاه عشان يرجع
// يتابع تقديماته. الحروف من غير 0 و O و 1 و I عشان مايتلخبطوش في الكتابة.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const LENGTH = 8;

export function newCode() {
    let out = '';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const buffer = new Uint32Array(LENGTH);
        crypto.getRandomValues(buffer);
        for (let i = 0; i < LENGTH; i += 1) out += ALPHABET[buffer[i] % ALPHABET.length];
    } else {
        for (let i = 0; i < LENGTH; i += 1) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
    return `RZ-${out}`;
}

// المقارنة من غير شرطات ولا حروف صغيرة، والأرقام العربية بتتحوّل لوحدها.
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
