import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4281,r));

// نجيب الرد الحقيقي مرة واحدة ونستخدمه في الاختبار
const EP='https://script.google.com/macros/s/AKfycbxwUSxz_fGqrXM9DGUxerGC1uvD2QUD8FM61LHmJZm-PpHy9yjfQ-3vTTm0cPEA5EIgiw/exec?action=jobs';
const raw = await (await fetch(EP)).text();
const i = raw.indexOf('('), j = raw.lastIndexOf(')');
const payload = JSON.parse(raw.slice(i+1, j));
const extra = { ...payload.jobs[0], ref: 'RZ-TEST-9', title: 'وظيفة تجريبية للاختبار', company: 'شركة اختبار' };
const bodyWithExtra = '__rezqStatusCallback(' + JSON.stringify({ ...payload, jobs: [...payload.jobs, extra] }) + ')';

const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.setRequestInterception(true);
let epHits = 0, mode = 'real';
p.on('request', (req) => {
  const u = req.url();
  if (u.includes('script.google.com')) {
    epHits += 1;
    if (mode === 'fail') { req.abort(); return; }
    if (mode === 'extra') { req.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', body: bodyWithExtra }); return; }
    req.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', body: raw });
    return;
  }
  req.continue();
});
await p.goto('http://127.0.0.1:4281/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2500));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,800));
const snap = () => p.evaluate(() => ({
  count: (document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1],
  label: document.querySelector('.update-when')?.textContent,
  bar: document.querySelector('.new-build-bar.is-jobs')?.textContent?.trim() || null,
  ver: document.querySelector('.made-ver')?.textContent,
}));
const out = {};
out.initial = await snap();
// ١) رجوع للتطبيق: بنضيف وظيفة في الرد
mode = 'extra';
await p.evaluate(() => window.dispatchEvent(new Event('focus')));
await new Promise(r=>setTimeout(r,2500));
out.afterFocusWithNew = await snap();
await p.screenshot({ path: '/downloads/rezq/L1-local-390-newjobs-bar.png' });
// ٢) نعرضها
const btn = await p.$('.new-build-bar.is-jobs .new-build-btn');
if (btn) { await btn.click(); await new Promise(r=>setTimeout(r,900)); }
out.afterShow = await snap();
// ٣) فشل الجلب (بعد ما يعدي وقت منع التكرار)
mode = 'fail';
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(() => window.dispatchEvent(new Event('focus')));
await new Promise(r=>setTimeout(r,7000));
out.afterFail = await snap();
out.epHits = epHits;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
