import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4320,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4320/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2400));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
const out={};
out.setup = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent,
  groups: [...document.querySelectorAll('.sj-label, .file-caption')].map(e=>e.textContent.trim()).slice(0,8),
  chips: document.querySelectorAll('.hchip').length, saveBtn: [...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(t=>/كمّل|احفظ/.test(t)) }));
await p.screenshot({ path: '/downloads/rezq/EA-390-register-1.png' });
await p.evaluate(() => window.scrollTo(0, 900));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path: '/downloads/rezq/EB-390-register-2.png' });
// اختار مجال وشوف «اتحفظ» والعدد
await p.evaluate(() => { const chips=[...document.querySelectorAll('.hchip')]; const e=chips.find(c=>/^هندسة/.test(c.textContent)); if(e) e.click(); });
await new Promise(r=>setTimeout(r,600));
out.afterPick = await p.evaluate(() => ({ savedNote: document.querySelector('.save-note')?.textContent, stored: JSON.parse(localStorage.getItem('rezq.fit.v1')||'{}').fields }));
// استنى تختفي
await new Promise(r=>setTimeout(r,2000));
out.afterWait = await p.evaluate(() => document.querySelector('.save-note')?.textContent);
// كمّل
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/كمّل للوظايف/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1200));
out.afterContinue = await p.evaluate(() => ({ head: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent).slice(0,2), badges: document.querySelectorAll('.sj-fit-badge').length }));
// ارجع للشاشة: الاختيار لسه موجود
await p.reload({ waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
out.afterReload = await p.evaluate(() => ({ stored: JSON.parse(localStorage.getItem('rezq.fit.v1')||'{}').fields, done: JSON.parse(localStorage.getItem('rezq.fit.v1')||'{}').done }));
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
