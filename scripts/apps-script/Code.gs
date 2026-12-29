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
var REG2_TAB = 'بيانات المسجلين';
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
    if (action === 'post') return reply(saveEmployerJob(params));
    if (action === 'employer') return reply(employerJobs(params.phone));
    if (action === 'jobs') return reply(listJobs());
    if (action === 'deltest') return reply(deleteTestJob(params.ref));
    if (action === 'visit') return reply(saveVisit(params));
    if (action === 'stats') return reply(visitStats());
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

// مقارنة الموبايل بآخر 9 أرقام: أي صفر أو +20 أو مسافات بتتشال من الاتنين،
// فالرقم القديم اللي اتخزن من غير الصفر بيتلاقى عادي من غير ما نلمس صفوفه.
function tail9(value) {
    return String(value || '').replace(/[^\d]/g, '').slice(-9);
}

function samePhone(a, b) {
    var x = tail9(a);
    var y = tail9(b);
    return x.length === 9 && x === y;
}

function codeOf(params) {
    return String(params.code || '').trim().toUpperCase();
}

function regHeader() {
    return [
        'التاريخ والوقت', 'الاسم الرباعي', 'الموبايل', 'المؤهل', 'الموقف من التجنيد', 'النوع',
        'الخبرة', 'سنين الخبرة', 'الإيميل', 'السكن', 'المرجع', 'السن', 'التخصص', 'ملاحظات',
        'رقم الكود', 'السيرة الذاتية', 'الراتب المطلوب',
        'الخبرة من', 'الخبرة لسنة', 'المهارات', 'مهارات الكمبيوتر', 'رخصة القيادة', 'الراتب', 'الحالة الوظيفية',
    ];
}

function ensureRegSheet() {
    var tab = regSheet();
    if (tab.getLastRow() === 0) {
        tab.appendRow(regHeader());
        return tab;
    }
    var head = tab.getRange(1, 1, 1, Math.max(tab.getLastColumn(), 1)).getValues()[0];
    var hasCv = false;
    for (var i = 0; i < head.length; i += 1) {
        if (String(head[i]).indexOf('السيرة') === 0) hasCv = true;
    }
    if (!hasCv) tab.getRange(1, head.length + 1).setValue('السيرة الذاتية');
    // عنوان عمود المرجع بيتوضّح بس؛ مفيش أي تغيير في بيانات الصفوف القديمة.
    if (String(head[10] || '').trim() === 'المرجع') tab.getRange(1, 11).setValue('كود التسجيل (المرجع)');
    // الأعمدة الجديدة بتتضاف في آخر العناوين لو مش موجودة.
    var wanted = regHeader();
    var width = Math.max(tab.getLastColumn(), head.length);
    if (width < wanted.length) {
        for (var c = width + 1; c <= wanted.length; c += 1) {
            tab.getRange(1, c).setValue(wanted[c - 1]);
        }
    }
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
        String(params.salary || ''),
        String(params.expFrom || ''),
        String(params.expTo || ''),
        String(params.skills || ''),
        String(params.computers || ''),
        String(params.licenses || ''),
        String(params.salary || ''),
        String(params.status || ''),
    ];
    var found = findRegIndexByCode(code) || findRegIndexByPhone(params.phone);
    if (found > 0) {
        var current = tab.getRange(found, 1, 1, values.length).getValues()[0];
        if (!values[15] && current[15]) values[15] = current[15];
        // الموبايل والمرجع والكود بيتكتبوا كنص عشان الصفر الأول ما يضيعش.
        tab.getRange(found, 3).setNumberFormat('@');
        tab.getRange(found, 11).setNumberFormat('@');
        tab.getRange(found, 15).setNumberFormat('@');
        tab.getRange(found, 1, 1, values.length).setValues([values]);
        saveRegistrant(params);
        return true;
    }
    tab.appendRow(values);
    var last = tab.getLastRow();
    tab.getRange(last, 3).setNumberFormat('@').setValue(String(params.phone || ''));
    tab.getRange(last, 11).setNumberFormat('@').setValue(String(params.ref || ''));
    tab.getRange(last, 15).setNumberFormat('@').setValue(code);
    saveRegistrant(params);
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

// البحث بالموبايل اتقفل: الرقم بيعرّف السجل بس مش بيثبت إن اللي بيدوّر هو صاحبه،
// فكان أي حد يعرف رقم حد يشوف كوده واسمه وتقديماته. التحقق من الملكية (كود على
// الموبايل) لسه مش موجود، فمفيش أي بيانات بتترجع لحد ما يتبني.
function byPhone(phone) {
    return { ok: false, lookupOff: true, applications: [] };
}

// النسخة القديمة سايبينها هنا للمرجع بس، ومش متوصلة بأي action.
function byPhoneRaw(phone) {
    var payload = rowPayload(findRegIndexByPhone(phone));
    if (payload) return payload;
    return { ok: false, found: false, applications: [] };
}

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
        regSheet().getRange(index, 16).setValue(url);
    }
    return { ok: true, url: url, name: file.getName() };
}

function folderFor() {
    var folders = DriveApp.getFoldersByName(CV_FOLDER);
    if (folders.hasNext()) return folders.next();
    return DriveApp.createFolder(CV_FOLDER);
}

// وظايف الشركات: كل وظيفة شركة بتتسجل بموبايل المسؤول، عشان صاحب الشركة
// يفتح بشكله هو ويشوف وظايفه والمتقدمين على كل واحدة.
var JOB_TAB = 'وظايف الشركات';
// الإعلانات اللي أصحاب العمل بيبعتوها بتتسجل هنا «مراجعة»، ومحدش بيشوفها من
// التطبيق. لما تتوافق بتتنقل لتاب النشر «وظايف الشركات» بحالة «منشورة».
var REVIEW_TAB = 'وظايف مقدّمة';

function jobSheet() {
    var b = book();
    var tab = b.getSheetByName(JOB_TAB);
    if (tab) return tab;
    tab = b.insertSheet(JOB_TAB);
    tab.appendRow(['التاريخ والوقت', 'المرجع', 'اسم الشركة', 'المسؤول', 'الموبايل', 'الإيميل', 'الوظيفة', 'المكان', 'الراتب', 'الشروط', 'العدد المطلوب', 'الحالة', 'المجال', 'حالة النشر']);
    return tab;
}

// عمودين جداد في آخر الشيت: «المجال» و«حالة النشر». بنكتب عناوينهم لو مش موجودة.
function ensureJobHeaders(tab) {
    var head = tab.getRange(1, 1, 1, 14).getValues()[0];
    if (String(head[12] || '').trim() !== 'المجال' || String(head[13] || '').trim() !== 'حالة النشر') {
        tab.getRange(1, 13, 1, 2).setValues([['المجال', 'حالة النشر']]);
    }
}

// تاب المراجعة: بنعمله بنفس عناوين تاب النشر لو مش موجود.
function reviewSheet() {
    var b = book();
    var tab = b.getSheetByName(REVIEW_TAB);
    if (tab) return tab;
    tab = b.insertSheet(REVIEW_TAB);
    tab.appendRow(['التاريخ والوقت', 'المرجع', 'اسم الشركة', 'المسؤول', 'الموبايل', 'الإيميل', 'الوظيفة', 'المكان', 'الراتب', 'الشروط', 'العدد المطلوب', 'الحالة', 'المجال', 'حالة النشر', 'طريقة التقديم', 'تاريخ نشر الإعلان']);
    return tab;
}

function saveEmployerJob(params) {
    var phone = String(params.phone || '');
    if (!digits(phone)) return { ok: false, error: 'no-phone' };
    if (!String(params.title || '').trim()) return { ok: false, error: 'no-title' };
    // الإعلان بيروح تاب المراجعة، مش تاب النشر.
    var tab = reviewSheet();
    var ref = String(params.ref || '') || ('RZ-JOB-' + new Date().getTime() + '-' + digits(phone));
    ensureJobHeaders(tab);
    tab.getRange(tab.getLastRow() + 1, 5).setNumberFormat('@');
    tab.appendRow([
        String(params.date || new Date().toISOString()),
        ref,
        String(params.company || ''),
        String(params.contact || ''),
        phone,
        String(params.email || ''),
        String(params.title || ''),
        String(params.place || ''),
        String(params.salary || ''),
        String(params.req || ''),
        String(params.openings || ''),
        String(params.status || 'مراجعة'),
        String(params.category || ''),
        'مراجعة',
        String(params.apply || ''),
        '',
    ]);
    // الموبايل بيتكتب تاني كنص في نفس السطر، عشان الصفر الأول ما يضيعش
    // (الشيت كان بيحوّله رقم: 1000000000 بدل 01000000000).
    var lastRow = tab.getLastRow();
    tab.getRange(lastRow, 5).setNumberFormat('@').setValue(String(phone));
    return { ok: true, ref: ref, tab: REVIEW_TAB };
}

// الوظايف المنشورة بس: أي صف حالته «منشورة» في عمود حالة النشر.
// تاب الوظايف للقراءة بس: مش بنعمله لو مش موجود، عشان «التاب مش موجود» تبان
// كخطأ واضح بدل ما نعرض صفر وظايف كأنها الحقيقة.
function findJobSheet() {
    return book().getSheetByName(JOB_TAB);
}

// أعمدة تاب الوظايف بتتقرا بالاسم مش بالحرف: لو اتضاف عمود جديد أو اتحرك
// عمود، القراية بتفضل صح. «طريقة التقديم» و«تاريخ نشر الإعلان» في آخر الشيت.
function jobColumns(tab) {
    var last = Math.max(tab.getLastColumn(), 16);
    var head = tab.getRange(1, 1, 1, last).getValues()[0].map(function (h) { return String(h || '').trim(); });
    function find(names, fallback) {
        for (var i = 0; i < names.length; i += 1) {
            var at = head.indexOf(names[i]);
            if (at >= 0) return at;
        }
        return fallback;
    }
    return {
        width: last,
        time: find(['التاريخ والوقت'], 0),
        ref: find(['المرجع'], 1),
        company: find(['اسم الشركة'], 2),
        phone: find(['الموبايل'], 4),
        email: find(['الإيميل', 'الايميل'], 5),
        title: find(['الوظيفة'], 6),
        place: find(['المكان'], 7),
        salary: find(['الراتب'], 8),
        req: find(['الشروط'], 9),
        category: find(['المجال'], 12),
        publish: find(['حالة النشر'], 13),
        contact: find(['طريقة التقديم', 'التواصل'], 14),
        posted: find(['تاريخ نشر الإعلان'], 15)
    };
}

function listJobs() {
    var tab = findJobSheet();
    if (!tab) return { ok: false, error: 'no-tab', tab: JOB_TAB, jobs: [] };
    ensureJobHeaders(tab);
    var col = jobColumns(tab);
    var out = [];
    if (tab.getLastRow() >= 2) {
        var rows = tab.getRange(2, 1, tab.getLastRow() - 1, col.width).getValues();
        for (var i = 0; i < rows.length; i += 1) {
            var publish = String(rows[i][col.publish] || '').trim();
            if (publish !== 'منشورة') continue;
            out.push({
                ref: String(rows[i][col.ref] || ''),
                company: String(rows[i][col.company] || ''),
                contact: String(rows[i][col.contact] || ''),
                phone: String(rows[i][col.phone] || ''),
                email: String(rows[i][col.email] || ''),
                title: String(rows[i][col.title] || ''),
                place: String(rows[i][col.place] || ''),
                salary: String(rows[i][col.salary] || ''),
                req: String(rows[i][col.req] || ''),
                date: String(rows[i][col.time] || ''),
                posted: String(rows[i][col.posted] || ''),
                category: String(rows[i][col.category] || '')
            });
        }
    }
    if (out.length === 0) return { ok: true, jobs: [], empty: true, tab: JOB_TAB };
    return { ok: true, jobs: out };
}

// حذف صفوف الاختبار بس: أي مرجع بيبدأ بـ RZ-TEST-.
function deleteTestJob(ref) {
    var target = String(ref || '');
    if (target.indexOf('RZ-TEST-') !== 0) return { ok: false, error: 'not-test-row' };
    var tab = jobSheet();
    var removed = 0;
    if (tab.getLastRow() >= 2) {
        var rows = tab.getRange(2, 1, tab.getLastRow() - 1, 14).getValues();
        for (var i = rows.length - 1; i >= 0; i -= 1) {
            if (String(rows[i][1] || '') === target) {
                tab.deleteRow(i + 2);
                removed += 1;
            }
        }
    }
    return { ok: true, removed: removed };
}

// شاشة الشركة بالموبايل اتقفلت لنفس السبب: كانت بترجّع أسماء وأرقام المتقدمين
// لأي حد يكتب رقم الشركة. مفيش بيانات متقدمين بتظهر غير بعد تحقق من صاحب الرقم.
function employerJobs(phone) {
    return { ok: false, lookupOff: true, jobs: [] };
}

// النسخة القديمة للمرجع بس، ومش متوصلة بأي action.
function employerJobsRaw(phone) {
    if (!digits(phone)) return { ok: false, error: 'no-phone', jobs: [] };
    var tab = jobSheet();
    var jobs = [];
    if (tab.getLastRow() >= 2) {
        var rows = tab.getRange(2, 1, tab.getLastRow() - 1, 12).getValues();
        for (var i = 0; i < rows.length; i += 1) {
            if (!samePhone(rows[i][4], phone)) continue;
            jobs.push({
                ref: String(rows[i][1] || ''),
                company: String(rows[i][2] || ''),
                title: String(rows[i][6] || ''),
                place: String(rows[i][7] || ''),
                salary: String(rows[i][8] || ''),
                date: String(rows[i][0] || ''),
                status: String(rows[i][11] || ''),
                applicants: [],
            });
        }
    }
    // عدد المتقدمين لكل وظيفة: بنطابق الوظيفة والشركة في تاب «التقديمات».
    var apps = appSheet();
    if (apps && apps.getLastRow() >= 2) {
        var arows = apps.getRange(2, 1, apps.getLastRow() - 1, Math.max(apps.getLastColumn(), 14)).getValues();
        for (var j = 0; j < jobs.length; j += 1) {
            for (var k = 0; k < arows.length; k += 1) {
                var sameTitle = String(arows[k][2] || '').trim() === jobs[j].title.trim();
                var sameCompany = String(arows[k][3] || '').trim() === jobs[j].company.trim();
                if (!sameTitle || !sameCompany) continue;
                jobs[j].applicants.push({
                    name: String(arows[k][5] || ''),
                    phone: String(arows[k][6] || ''),
                    date: String(arows[k][0] || ''),
                    status: String(arows[k][13] || 'تم التقديم'),
                });
            }
        }
    }
    return { ok: true, jobs: jobs };
}

// «بيانات المسجلين»: نفس التسجيل بترتيب أعمدة تاب المزامنة بالظبط.
// الترتيب ثابت ومينفعش يتغيّر: كود التسجيل، الاسم، الموبايل (نص)، الإيميل، السن،
// المنطقة، المجال، المؤهل، سنين الخبرة، الخبرة من، الخبرة لسنة، المهارات،
// الكمبيوتر، الرخصة، الراتب، الحالة الوظيفية، التاريخ، المرجع، التجنيد، النوع،
// الخبرة المسجلة سابقاً، ملاحظات المصدر.
function saveRegistrant(params) {
    var tab = book().getSheetByName(REG2_TAB);
    if (!tab) return false;
    var code = codeOf(params);
    var phone = String(params.phone || '');
    var row = [
        code,
        String(params.name || ''),
        phone,
        String(params.email || ''),
        String(params.age || ''),
        String(params.area || ''),
        String(params.specialty || ''),
        String(params.qualification || ''),
        String(params.years || ''),
        String(params.expFrom || ''),
        String(params.expTo || ''),
        String(params.skills || ''),
        String(params.computers || ''),
        String(params.licenses || ''),
        String(params.salary || ''),
        String(params.status || params.experience || ''),
        String(params.date || new Date().toISOString()),
        String(params.ref || ''),
        String(params.military || ''),
        String(params.gender || ''),
        String(params.experience || ''),
        'التطبيق',
    ];
    var target = 0;
    var last = tab.getLastRow();
    if (last >= 2) {
        var rows = tab.getRange(2, 1, last - 1, 3).getValues();
        for (var i = 0; i < rows.length; i += 1) {
            if (code && String(rows[i][0] || '').trim().toUpperCase() === code) { target = i + 2; break; }
            if (!target && samePhone(rows[i][2], phone)) target = i + 2;
        }
    }
    if (!target) target = last + 1;
    tab.getRange(target, 1, 1, row.length).setValues([row]);
    tab.getRange(target, 3).setNumberFormat('@').setValue(phone);
    return true;
}

function reply(payload) {
    var body = CALLBACK + '(' + JSON.stringify(payload) + ');';
    return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JAVASCRIPT);
}

// ---------- عدّاد الزيارات (مجمّع، بدون أي بيانات شخصية) ----------
// صف واحد لكل جلسة فتح للتطبيق: التاريخ، أول صفحة، المنطقة لو المستخدم حدّدها،
// وعدد ضغطات «كلّم» و«واتساب» في الجلسة. مفيش IP ولا اسم ولا رقم.
var VISIT_TAB = 'زيارات';
var VISIT_SIDS = 'REZQ_VISIT_SIDS';

function visitSheet() {
    var book = SpreadsheetApp.openById(SHEET_ID);
    var sheet = book.getSheetByName(VISIT_TAB);
    if (!sheet) {
        sheet = book.insertSheet(VISIT_TAB);
        sheet.appendRow(['الوقت', 'التاريخ', 'أول صفحة', 'المنطقة', 'ضغطات كلّم', 'ضغطات واتساب', 'الجلسة']);
        sheet.setFrozenRows(1);
    }
    return sheet;
}

function saveVisit(params) {
    var sid = String(params.sid || '').slice(0, 40);
    if (!sid) return { ok: false };
    var props = PropertiesService.getScriptProperties();
    var seen = '|' + String(props.getProperty(VISIT_SIDS) || '') + '|';
    if (seen.indexOf('|' + sid + '|') >= 0) return { ok: true, dup: true };
    var lock = LockService.getScriptLock();
    try {
        lock.waitLock(5000);
    } catch (err) {
        return { ok: false };
    }
    try {
        visitSheet().appendRow([
            new Date(),
            String(params.day || '').slice(0, 20),
            String(params.first || '').slice(0, 60),
            String(params.area || '').slice(0, 40),
            Number(params.calls || 0) || 0,
            Number(params.whatsapps || 0) || 0,
            sid
        ]);
        props.setProperty(VISIT_SIDS, (seen + sid + '|').slice(-4000));
        return { ok: true };
    } finally {
        lock.releaseLock();
    }
}

function visitStats() {
    var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(VISIT_TAB);
    if (!sheet) return { ok: true, empty: true, today: 0, week: 0, total: 0, calls: 0, whatsapps: 0, areas: [] };
    var rows = sheet.getDataRange().getValues();
    var areas = {};
    var today = 0;
    var week = 0;
    var total = 0;
    var calls = 0;
    var whatsapps = 0;
    var now = new Date();
    var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    for (var i = 1; i < rows.length; i += 1) {
        var day = String(rows[i][1] || '').slice(0, 10);
        if (!day) continue;
        total += 1;
        calls += Number(rows[i][4] || 0) || 0;
        whatsapps += Number(rows[i][5] || 0) || 0;
        var area = String(rows[i][3] || '').trim();
        if (area) areas[area] = (areas[area] || 0) + 1;
        var parsed = new Date(day + 'T00:00:00');
        if (!isNaN(parsed.getTime())) {
            var diff = Math.floor((midnight - parsed.getTime()) / 86400000);
            if (diff === 0) today += 1;
            if (diff >= 0 && diff < 7) week += 1;
        }
    }
    var top = Object.keys(areas)
        .map(function (name) { return { name: name, count: areas[name] }; })
        .sort(function (a, b) { return b.count - a.count; })
        .slice(0, 3);
    return { ok: true, today: today, week: week, total: total, calls: calls, whatsapps: whatsapps, areas: top };
}
