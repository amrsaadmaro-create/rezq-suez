import { jobs as builtin, mapSheetJob, isCompleteJob } from './src/jobs';
const EP='https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const raw = await (await fetch(EP)).text();
const i=raw.indexOf('('), j=raw.lastIndexOf(')');
const data = JSON.parse(raw.slice(i+1,j));
const sheet = (data.jobs||[]).map(mapSheetJob).filter((x:any)=>!!x && isCompleteJob(x));
const norm = (s:string)=>String(s||'').replace(/\s+/g,' ').trim();
const key = (t:string,c:string)=> norm(t).toLowerCase()+'|'+norm(c).toLowerCase();
const sheetKeys = new Set(sheet.map((x:any)=>key(x.title,x.company)));
const builtinKeys = new Set(builtin.map((x:any)=>key(x.title,x.company)));
const overlap = builtin.filter((x:any)=>sheetKeys.has(key(x.title,x.company)));
const ids = new Set([...sheet.map((x:any)=>x.id), ...builtin.map((x:any)=>x.id)]);
console.log(JSON.stringify({
  endpointRows: (data.jobs||[]).length,
  sheetValid: sheet.length,
  builtin: builtin.length,
  overlapByTitleCompany: overlap.length,
  overlapSamples: overlap.slice(0,3).map((x:any)=>x.title),
  uniqueIds: ids.size,
  total: sheet.length + builtin.length,
  closedInSheet: sheet.filter((x:any)=>x.status==='closed').length,
  closedInBuiltin: builtin.filter((x:any)=>x.status==='closed').length,
}, null, 1));
