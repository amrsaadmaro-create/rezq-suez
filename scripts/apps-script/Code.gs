// رزق السوايسة — خدمة التسجيل والمتابعة
//
// ده كود Google Apps Script بيتحط في مشروع مربوط بشيت «تسجيلات رزق السوايسة»
// ويتنشر كـ Web App (Execute as: me، Who has access: Anyone).
//
// ليه: التطبيق ثابت على GitHub Pages، ومحتاج:
//   ١) يحفظ التسجيل في الشيت بدل ما يعتمد على إيميل ممكن يضيع.
//   ٢) يقرا بيانات الكود من أي موبايل (متابعة عبر الأجهزة).
// الاتنين بيحصلوا من غير سيرفر مدفوع.
//
// الاستخدام من التطبيق:
//   - حفظ:  GET ?action=save&code=XXXX&name=...&phone=...
//   - تأكيد: GET ?code=XXXX&callback=__rezqStatusCallback  → JSONP
//   - متابعة: نفس النداء، بيرجع الاسم والتقديمات
//
// كل الردود JSONP باسم دالة ثابت، عشان الصفحة تقراها بسكربت عادي.

var SHEET_ID = '1HHBT3-8Td8WZK86rglJndID5hMpKku5M7LNCcqoU9GU';
var TAB = 'تسجيلات';
var CALLBACK = '__rezqStatusCallback';

function doGet(e) {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'lookup');
    var code = String(params.code || '').trim().toUpperCase();

    if (action === 'save') {
        var saved = saveRow(params);
        return reply({ ok: saved, code: code });
    }

    if (!code) return reply({ ok: false, error: 'no-code' });
    var row = findRow(code);
    if (!row) return reply({ applications: [], registered: false });
    return reply({
        ok: true,
        registered: true,
        name: row.name || '',
        phone: row.phone || '',
        applications: row.applications || [],
    });
}

function doPost(e) {
    var params = (e && e.parameter) || {};
    if (e && e.postData && e.postData.contents) {
        try {
            var body = JSON.parse(e.postData.contents);
            for (var key in body) params[key] = body[key];
        } catch (err) {
            // لو الجسم مش JSON، بنكمل بالبارامترات العادية.
        }
    }
    var code = String(params.code || '').trim().toUpperCase();
    return reply({ ok: saveRow(params), code: code });
}

function sheet() {
    var book = SpreadsheetApp.openById(SHEET_ID);
    return book.getSheetByName(TAB) || book.getSheets()[0];
}

function header() {
    return ['الكود', 'الاسم', 'الموبايل', 'السن', 'الإيميل', 'التخصص', 'المؤهل', 'التجنيد', 'النوع', 'الخبرة', 'سنين الخبرة', 'السكن', 'التاريخ'];
}

function ensureHeader() {
    var tab = sheet();
    if (tab.getLastRow() === 0) {
        tab.appendRow(header());
    }
    return tab;
}

function saveRow(params) {
    var code = String(params.code || '').trim().toUpperCase();
    if (!code) return false;
    var tab = ensureHeader();
    var values = [
        code,
        String(params.name || ''),
        String(params.phone || ''),
        String(params.age || ''),
        String(params.email || ''),
        String(params.specialty || ''),
        String(params.qualification || ''),
        String(params.military || ''),
        String(params.gender || ''),
        String(params.experience || ''),
        String(params.years || ''),
        String(params.area || ''),
        String(params.date || new Date().toISOString()),
    ];

    // نفس الكود مش بيتكرر: لو موجود بنحدّث سطره بدل ما نضيف سطر تاني.
    var found = findRowIndex(code);
    if (found > 0) {
        tab.getRange(found, 1, 1, values.length).setValues([values]);
        return true;
    }
    tab.appendRow(values);
    return true;
}

function findRowIndex(code) {
    var tab = ensureHeader();
    var last = tab.getLastRow();
    if (last < 2) return 0;
    var codes = tab.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < codes.length; i += 1) {
        if (String(codes[i][0]).trim().toUpperCase() === code) return i + 2;
    }
    return 0;
}

function findRow(code) {
    var index = findRowIndex(code);
    if (!index) return null;
    var tab = sheet();
    var values = tab.getRange(index, 1, 1, Math.max(tab.getLastColumn(), header().length)).getValues()[0];
    return {
        name: String(values[1] || ''),
        phone: String(values[2] || ''),
        applications: applicationsFor(code),
    };
}

// التقديمات بتتكتب في تاب تاني اسمه «تقديمات»: الكود، الوظيفة، الشركة، التاريخ، الحالة.
function applicationsFor(code) {
    var book = SpreadsheetApp.openById(SHEET_ID);
    var tab = book.getSheetByName('تقديمات');
    if (!tab || tab.getLastRow() < 2) return [];
    var rows = tab.getRange(2, 1, tab.getLastRow() - 1, 5).getValues();
    var out = [];
    for (var i = 0; i < rows.length; i += 1) {
        if (String(rows[i][0]).trim().toUpperCase() !== code) continue;
        out.push({
            job: String(rows[i][1] || ''),
            title: String(rows[i][2] || ''),
            company: String(rows[i][3] || ''),
            date: String(rows[i][4] || ''),
            status: String(rows[i][5] || 'تم التقديم'),
        });
    }
    return out;
}

function reply(payload) {
    var body = CALLBACK + '(' + JSON.stringify(payload) + ');';
    return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JAVASCRIPT);
}
