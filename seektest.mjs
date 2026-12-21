import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4350,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true })); } catch(e){} });
await p.goto('http://127.0.0.1:4350/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2400));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1400));
const out={};
out.card = await p.evaluate(() => ({ name: document.querySelector('.seeker-name')?.textContent, role: document.querySelector('.seeker-role')?.textContent,
  facts: [...document.querySelectorAll('.seeker-fact')].map(e=>e.textContent), phoneHidden: !!document.querySelector('.seeker-reveal'),
  empty: document.querySelector('.seeker-empty')?.textContent, publish: [...document.querySelectorAll('button')].some(b=>/انشر نفسك/.test(b.textContent)) }));
await p.screenshot({ path: '/downloads/rezq/LA-390-seekers.png' });
// معاينة
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/انشر نفسك/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,700));
out.preview = await p.evaluate(() => ({ shown: /كده إعلانك هيظهر/.test(document.body.innerText), confirm: [...document.querySelectorAll('button')].some(b=>/انشر إعلاني/.test(b.textContent)) }));
await p.screenshot({ path: '/downloads/rezq/LB-390-seekers-preview.png' });
// اظهر الرقم
await p.evaluate(() => { const b=document.querySelector('.seeker-reveal'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,400));
out.revealed = await p.evaluate(() => document.querySelector('.seeker-phone')?.textContent);
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
