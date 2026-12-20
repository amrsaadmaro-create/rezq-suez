# خدمة التسجيل والمتابعة (Google Apps Script)

الشيت: «تسجيلات رزق السوايسة» — `1HHBT3-8Td8WZK86rglJndID5hMpKku5M7LNCcqoU9GU`
تاب التسجيلات: `تسجيلات` (الأعمدة: الكود، الاسم، الموبايل، السن، الإيميل، التخصص، المؤهل، التجنيد، النوع، الخبرة، سنين الخبرة، السكن، التاريخ)
تاب التقديمات: `تقديمات` (الكود، الوظيفة، العنوان، الشركة، التاريخ، الحالة)

## خطوات النشر (مرة واحدة)

1. افتح https://script.google.com/home بحساب amrsaadmaro@gmail.com → **New project**.
2. امسح المحتوى الافتراضي والصق `Code.gs`.
3. **Deploy → New deployment → Web app**:
   - Description: `rezq`
   - Execute as: **Me**
   - Who has access: **Anyone**
4. انسخ لينك الـ Web app (`https://script.google.com/macros/s/…/exec`).
5. حطه في `src/lookup.ts` → `export const LOOKUP_URL = '<اللينك>';`
6. في التطبيق: التسجيل بيبعت `?action=save` على نفس اللينك، وبعدها بيتأكد بـ `?code=…` — ومش بيقول «تم» غير لما الرد يقول إن السطر اتسجل.
7. «متابعة» بتقرا من نفس اللينك بالكود، فبتشتغل من أي موبايل.

## اختبار
- `curl -L '<URL>?code=TEST1'` لازم يرجع `__rezqStatusCallback({"applications":[],"registered":false});`
- `curl -L '<URL>?action=save&code=TEST1&name=تجربة&phone=01000000000'` ثم نفس النداء الأول لازم يرجع `registered: true`.
