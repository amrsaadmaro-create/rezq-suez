import { jobs as builtin, mapSheetJob, isCompleteJob } from './src/jobs';
import { requiredEdu, requiredYears } from './src/fit';
const EP='https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const raw = await (await fetch(EP)).text();
const i=raw.indexOf('('), j=raw.lastIndexOf(')');
const data = JSON.parse(raw.slice(i+1,j));
const sheet = (data.jobs||[]).map(mapSheetJob).filter((x:any)=>!!x && isCompleteJob(x));
const all = [...builtin, ...sheet];
const years = all.map((x:any)=>requiredYears(String(x.req||'')));
const edus = all.map((x:any)=>requiredEdu([x.req,x.title,x.category].join(' ')));
const count = (arr:any[]) => arr.reduce((m:any,k:any)=>{m[String(k)]=(m[String(k)]||0)+1;return m;},{});
console.log(JSON.stringify({
  total: all.length,
  years: count(years),
  edu: count(edus),
  samplesYears: all.filter((x:any)=>requiredYears(String(x.req||''))!==null).slice(0,4).map((x:any)=>({req:String(x.req).slice(0,70), y:requiredYears(String(x.req))})),
  noYears: all.filter((x:any)=>requiredYears(String(x.req||''))===null).slice(0,3).map((x:any)=>String(x.req).slice(0,70)),
}, null, 1));
