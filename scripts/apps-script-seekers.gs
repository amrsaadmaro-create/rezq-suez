/**
 * قسم «شغلني» — إضافات على نفس مشروع Apps Script بتاع نقطة البيانات.
 *
 * الخطوات عند عمرو:
 * 1) افتح الشيت ← Extensions ← Apps Script.
 * 2) الصق الدوال اللي تحت في آخر الملف (من غير ما تلمس دوال الوظايف).
 * 3) Deploy ← Manage deployments ← ✏️ ← Version: New version ← Deploy.
 *
 * الأكشنز الجديدة: seekers / publishSeeker / removeSeeker
 * التاب: «شغلني» — بيتعمل لوحده أول مرة. مفيش أي كتابة في تاب الوظايف.
 */

var SEEK_TAB = 'شغلني';
var SEEK_HEAD = ['الكود', 'الاسم', 'المهنة', 'المؤهل', 'سنوات الخبرة', 'المنطقة', 'الموبايل', 'التاريخ', 'الحالة'];

function seekSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SEEK_TAB);
  if (!sh) {
    sh = ss.insertSheet(SEEK_TAB);
    sh.appendRow(SEEK_HEAD);
    sh.setRightToLeft(true);
    sh.getRange(1, 1, 1, SEEK_HEAD.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function seekRows_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, SEEK_HEAD.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    if (!String(r[0]).trim()) continue;
    out.push({
      code: String(r[0]).trim(),
      name: String(r[1]).trim(),
      role: String(r[2]).trim(),
      edu: String(r[3]).trim(),
      years: String(r[4]).trim(),
      area: String(r[5]).trim(),
      phone: String(r[6]).replace(/[^0-9]/g, ''),
      at: String(r[7]).trim(),
      status: String(r[8]).trim() || 'منشور',
      row: i + 2,
    });
  }
  return out;
}

function doGetSeekers_() {
  var sh = seekSheet_();
  var rows = seekRows_(sh).filter(function (r) { return r.status === 'منشور'; });
  rows.forEach(function (r) { delete r.row; });
  return { ok: true, seekers: rows };
}

function doPublishSeeker_(e) {
  var sh = seekSheet_();
  var code = String(e.parameter.code || '').trim();
  var name = String(e.parameter.name || '').trim();
  var phone = String(e.parameter.phone || '').replace(/[^0-9]/g, '');
  if (!code || !name || phone.length < 10) {
    return { ok: false, error: 'بيانات ناقصة' };
  }
  var rows = seekRows_(sh);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].code === code) return { ok: false, error: 'الكود مستخدم' };
  }
  // الموبايل كنص عشان الصفر اللي في الأول ما يضيعش.
  sh.getRange(sh.getLastRow() + 1, 1, 1, SEEK_HEAD.length).setValues([[
    code, name, String(e.parameter.role || ''), String(e.parameter.edu || ''),
    String(e.parameter.years || ''), String(e.parameter.area || ''), "'" + phone,
    String(e.parameter.at || new Date().toISOString()), 'منشور',
  ]]);
  sh.getRange(sh.getLastRow(), 7).setNumberFormat('@');
  return { ok: true, code: code };
}

function doRemoveSeeker_(e) {
  var sh = seekSheet_();
  var code = String(e.parameter.code || '').trim();
  if (!code) return { ok: false, error: 'مفيش كود' };
  var rows = seekRows_(sh);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].code === code) {
      sh.getRange(rows[i].row, 9).setValue('متشال');
      return { ok: true };
    }
  }
  return { ok: false, error: 'مفيش إعلان بالكود ده' };
}
