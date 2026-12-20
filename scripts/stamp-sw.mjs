// كل نشر بياخد رقم نسخة جديد في sw.js، فالكاش القديم بيتمسح والمتصفح بيسحب
// النسخة الجديدة على طول بدل ما يفضل على كود قديم.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'docs/sw.js';
const stamp = String(Date.now());
const source = readFileSync(file, 'utf8');
if (!source.includes('__BUILD__')) {
    console.error('sw.js: مفيش __BUILD__ أكتبه');
    process.exit(1);
}
writeFileSync(file, source.replace("'__BUILD__'", `'${stamp}'`));
console.log('sw version', stamp);
