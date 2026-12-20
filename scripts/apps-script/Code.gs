// رزق السوايسة — خدمة التسجيل والمتابعة والسيرة الذاتية
//
// Web App مربوط بشيت «تسجيلات رزق السوايسة» (Execute as: me، Who has access: Anyone).
// كل الردود JSONP باسم دالة ثابت عشان الصفحة تقراها بسكربت عادي.
//
// الأفعال (GET أو POST بجسم JSON):
//   save    → حفظ/تحديث تسجيل في «التسجيلات»
//   byphone → بحث بالموبايل: بيرجّع الكود والاسم والتقديمات
//   code    → بحث بالكود (الافتراضي لو مفيش action)
//   cv      → رفع السيرة الذاتية مرة واحدة على درايف ولينك بيتحفظ في سطر التسجيل
//   apply   → تسجيل تقديم في «التقديمات» (المرجع بيمنع التكرار)

var SHEET_ID = '1HHBT3-8Td8WZK86rglJndID5hMpKku5M7LNCcqoU9GU';
var REG_TAB = 'التسجيلات';
var APP_TAB = 'التقديمات';
var CALLBACK = '__rezqStatusCallback';
var CV_FOLDER = 'رزق السوايسة - السير الذاتية';

function doGet(e) {
    return handle((e && e.parameter) || {});
}

function doPost(e) {
    var params = (e && e.parameter) || {};
    if (e && e.postData && e.postData.contents) {
        try {
            var body = JSON.parse(e.postData.contents);
            for (var key in body) params[key] = body[key];
        } catch (err) {
            // الجسم مش JSON: بنكمّل بالبارامترات العادية.
        }
    }
    return handle(params);
}

function handle(params) {
    var action = String(params.action || 'code').toLowerCase();
    if (action === 'save') {
        var ok = saveRegistration(params);
        return reply({ ok: ok, code: codeOf(params) });
    }
    if (action === 'byphone' || action === 'phone') return reply(byPhone(params.phone));
    if (action === 'apply') return reply(saveApplication(params));
    if (action === 'cv' || action === 'uploadcv') return reply(saveCv(params));
    return reply(byCode(params.code));
}

function book() {
    return SpreadsheetApp.openById(SHEET_ID);
}

function regSheet() {
    var b = book();
    return b.getSheetByName(REG_TAB) || b.getSheets()[0];
}

function appSheet() {
    return book().getSheetByName(APP_TAB);
}

function digits(value) {
    var text = String(value || '').replace(/[^\d]/g, '');
    if (text.indexOf('0020') === 0) text = text.slice(4);
    else if (text.indexOf('20') === 0 && text.length > 10) text = text.slice(2);
    return text.replace(/^0+/, '');
}

function samePhone(a, b) {
    var x = digits(a);
    var y = digits(b);
    return Boolean(x) && x === y;
}

function codeOf(params) {
    return String(params.code || '').trim().toUpperCase();
}

function regHeader() {
    return [
        'التاريخ والوقت', 'الاسم الرباعي', 'الموبايل', 'المؤهل', 'الموقف من التجنيد', 'النوع',
        'الخبرة', 'سنين الخبرة', 'الإيميل', 'السكن', 'المرجع', 'السن', 'التخصص', 'ملاحظات',
        'رقم الكود', 'السيرة الذاتية',
    ];
}

function ensureRegSheet() {
    var tab = regSheet();
    if (tab.getLastRow() === 0) {
        tab.appendRow(regHeader());
        return tab;
    }
    // عمود السيرة الذاتية بيتضاف لو مش موجود، من غير ما نلمس أي سطر تاني.
    var head = tab.getRange(1, 1, 1, Math.max(tab.getLastColumn(), 1)).getValues()[0];
    var hasCv = false;
    for (var i = 0; i < head.length; i += 1) {
        if (String(head[i]).indexOf('السيرة') === 0) hasCv = true;
    }
    if (!hasCv) tab.getRange(1, head.length + 1).setValue('السيرة الذاتية');
    return tab;
}

function regRows() {
    var tab = ensureRegSheet();
    var last = tab.getLastRow();
    if (last < 2) return [];
    return tab.getRange(2, 1, last - 1, Math.max(tab.getLastColumn(), regHeader().length)).getValues();
}

function findRegIndexByCode(code) {
    if (!code) return 0;
    var rows = regRows();
    for (var i = 0; i < rows.length; i += 1) {
        if (String(rows[i][14] || '').trim().toUpperCase() === code) return i + 2;
    }
    return 0;
}

function findRegIndexByPhone(phone) {
    if (!digits(phone)) return 0;
    var rows = regRows();
    for (var i = 0; i < rows.length; i += 1) {
        if (samePhone(rows[i][2], phone)) return i + 2;
    }
    return 0;
}

function saveRegistration(params) {
    var code = codeOf(params);
    if (!code) return false;
    var tab = ensureRegSheet();
    var values = [
        String(params.date || new Date().toISOString()),
        String(params.name || ''),
        String(params.phone || ''),
        String(params.qualification || ''),
        String(params.military || ''),
        String(params.gender || ''),
        String(params.experience || ''),
        String(params.years || ''),
        String(params.email || ''),
        String(params.area || ''),
        String(params.ref || ''),
        String(params.age || ''),
        String(params.specialty || ''),
        String(params.notes || ''),
        code,
        String(params.cv || ''),
    ];
    // نفس الكود أو نفس الموبايل مش بيتكرر: بنحدّث السطر بدل ما نضيف واحد تاني.
    var found = findRegIndexByCode(code) || findRegIndexByPhone(params.phone);
    if (found > 0) {
        var current = tab.getRange(found, 1, 1, values.length).getValues()[0];
        // لينك السيرة القديم ميتشالش لو الحفظ الجديد مش فيه سيرة.
        if (!values[15] && current[15]) values[15] = current[15];
        tab.getRange(found, 1, 1, values.length).setValues([values]);
        return true;
    }
    tab.appendRow(values);
    return true;
}

function rowPayload(index) {
    if (!index) return null;
    var tab = regSheet();
    var values = tab.getRange(index, 1, 1, Math.max(tab.getLastColumn(), regHeader().length)).getValues()[0];
    var phone = String(values[2] || '');
    return {
        ok: true,
        registered: true,
        code: String(values[14] || '').trim().toUpperCase(),
        name: String(values[1] || ''),
        phone: phone,
        cv: String(values[15] || ''),
        applications: applicationsFor(phone),
    };
}

function byCode(code) {
    var wanted = String(code || '').trim().toUpperCase();
    var payload = rowPayload(findRegIndexByCode(wanted));
    if (payload) return payload;
    return { ok: false, registered: false, applications: [] };
}

function byPhone(phone) {
    var payload = rowPayload(findRegIndexByPhone(phone));
    if (payload) return payload;
    return { ok: false, found: false, applications: [] };
}

// التقديمات: التاريخ، المرجع، الوظيفة، الشركة، مكان العمل، الاسم، الموبايل، الإيميل،
// المؤهل، التجنيد، النوع، الخبرة، السيرة الذاتية، الحالة.
function applicationsFor(phone) {
    var tab = appSheet();
    if (!tab || tab.getLastRow() < 2) return [];
    var rows = tab.getRange(2, 1, tab.getLastRow() - 1, Math.max(tab.getLastColumn(), 14)).getValues();
    var out = [];
    for (var i = 0; i < rows.length; i += 1) {
        if (!samePhone(rows[i][6], phone)) continue;
        out.push({
            ref: String(rows[i][1] || ''),
            job: String(rows[i][2] || ''),
            company: String(rows[i][3] || ''),
            place: String(rows[i][4] || ''),
            date: String(rows[i][0] || ''),
            cv: String(rows[i][12] || ''),
            status: String(rows[i][13] || 'تم التقديم'),
        });
    }
    return out;
}

function saveApplication(params) {
    var phone = String(params.phone || '');
    if (!digits(phone)) return { ok: false, error: 'no-phone' };
    var tab = appSheet();
    if (!tab) return { ok: false, error: 'no-tab' };
    if (tab.getLastRow() === 0) {
        tab.appendRow(['التاريخ والوقت', 'المرجع', 'الوظيفة', 'الشركة', 'مكان العمل', 'الاسم الرباعي', 'الموبايل', 'الإيميل', 'المؤهل', 'الموقف من التجنيد', 'النوع', 'الخبرة', 'السيرة الذاتية', 'الحالة']);
    } else {
        var head = tab.getRange(1, 1, 1, Math.max(tab.getLastColumn(), 1)).getValues()[0];
        if (head.length < 14) {
            tab.getRange(1, 13).setValue('السيرة الذاتية');
            tab.getRange(1, 14).setValue('الحالة');
        }
    }
    var ref = String(params.ref || '') || ('RZ-APP-' + new Date().getTime() + '-' + digits(phone));
    // نفس المرجع مش بيتكرر.
    var last = tab.getLastRow();
    if (last >= 2) {
        var refs = tab.getRange(2, 2, last - 1, 1).getValues();
        for (var i = 0; i < refs.length; i += 1) {
            if (String(refs[i][0]).trim() === ref) return { ok: true, ref: ref, duplicate: true };
        }
    }
    var cv = String(params.cv || '');
    if (!cv) {
        var reg = rowPayload(findRegIndexByPhone(phone));
        if (reg && reg.cv) cv = reg.cv;
    }
    tab.appendRow([
        String(params.date || new Date().toISOString()),
        ref,
        String(params.job || ''),
        String(params.company || ''),
        String(params.place || ''),
        String(params.name || ''),
        phone,
        String(params.email || ''),
        String(params.qualification || ''),
        String(params.military || ''),
        String(params.gender || ''),
        String(params.experience || ''),
        cv,
        String(params.status || 'تم التقديم'),
    ]);
    return { ok: true, ref: ref, cv: cv };
}

// السيرة الذاتية: ملف واحد لكل موبايل، بيتحفظ على درايف واللينك بيرجع للتطبيق.
function saveCv(params) {
    var phone = String(params.phone || '');
    var base64 = String(params.base64 || params.data || '');
    if (!digits(phone) || !base64) return { ok: false, error: 'missing' };
    var name = String(params.filename || 'cv.pdf');
    var comma = base64.indexOf(',');
    if (comma >= 0) base64 = base64.slice(comma + 1);
    var folder = folderFor();
    var blob = Utilities.newBlob(Utilities.base64Decode(base64), String(params.mime || 'application/pdf'), digits(phone) + '-' + name);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var url = file.getUrl();
    var index = findRegIndexByPhone(phone);
    if (index > 0) {
        var tab = regSheet();
        tab.getRange(index, 16).setValue(url);
    }
    return { ok: true, url: url, name: file.getName() };
}

function folderFor() {
    var folders = DriveApp.getFoldersByName(CV_FOLDER);
    if (folders.hasNext()) return folders.next();
    return DriveApp.createFolder(CV_FOLDER);
}

function reply(payload) {
    var body = CALLBACK + '(' + JSON.stringify(payload) + ');';
    return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JAVASCRIPT);
}
