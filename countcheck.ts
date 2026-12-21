import { jobs as builtin, mapSheetJob, isCompleteJob, isExpired, STALE_DAYS, postedAgeDays } from './src/jobs';

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const res = await fetch(ENDPOINT, { redirect: 'follow' });
const raw = await res.text();
// الرد بييجي JSONP: __rezqStatusCallback({...}) — بنطلّع الجيسون من جواه.
const start = raw.indexOf('(');
const end = raw.lastIndexOf(')');
const jsonText = start >= 0 && end > start ? raw.slice(start + 1, end) : raw;
const data: any = JSON.parse(jsonText);
const rows: any[] = Array.isArray(data) ? data : (data.jobs || data.rows || []);
const mapped = rows.map(mapSheetJob).filter((x): any => !!x);
const valid = mapped.filter(isCompleteJob);
const fresh = valid.filter((j: any) => !isExpired(j));
const withUrl = fresh.filter((j: any) => !!j.sourceUrl);
console.log(JSON.stringify({
  endpointRows: rows.length,
  mapped: mapped.length,
  valid: valid.length,
  fresh: fresh.length,
  withUrl: withUrl.length,
  builtin: builtin.length,
  builtinFresh: builtin.filter((j: any) => !isExpired(j)).length,
  total: builtin.filter((j: any) => !isExpired(j)).length + fresh.length,
  sampleUrls: withUrl.slice(0, 5).map((j: any) => j.sourceUrl),
  droppedByValidation: mapped.length - valid.length,
}, null, 1));
