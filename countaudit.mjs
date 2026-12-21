import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
// ١) نقطة البيانات
const EP='https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const raw = await (await fetch(EP)).text();
const i=raw.indexOf('('), j=raw.lastIndexOf(')');
const data = JSON.parse(raw.slice(i+1,j));
const rows = data.jobs||[];
const out = { endpointRows: rows.length };
// ٢) التطبيق لايف
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); } catch(e){} });
await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,4000));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await new Promise(r=>setTimeout(r,1500));
out.app = await p.evaluate(() => ({
  head: document.querySelector('.home-sub')?.textContent?.trim(),
  heroCount: (document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1] || null,
  countLine: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
}));
// قايمة الوظايف: العدد الإجمالي
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('الوظايف')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1500));
out.jobsPage = await p.evaluate(() => ({ count: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1) }));
// الفلتر «الكل» في المنطقة والمجال
await p.evaluate(() => { const el=[...document.querySelectorAll('.sj-frow')].find(r=>/^الكل/.test(r.textContent)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,800));
out.afterReset = await p.evaluate(() => ({ count: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1) }));
await b.close();
console.log(JSON.stringify(out, null, 1));
