import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4340,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة'], area:'السخنة', exp:[], certs:'', done:true })); } catch(e){} });
await p.goto('http://127.0.0.1:4340/#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await new Promise(r=>setTimeout(r,600));
const out={};
out.similar = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.sj-list .sj-card .sj-title')].map(e=>e.textContent.trim()).slice(0,4),
  empty: /مفيش وظيفة شبهها/.test(document.body.innerText) }));
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path: '/downloads/rezq/JA-390-job-similar.png' });
// الرئيسية: شريط مناسب ليك
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('الرئيسية')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.strip = await p.evaluate(() => { const c=document.querySelector('.fit-mini'); const r=c?c.getBoundingClientRect():null; return { w: r?Math.round(r.width):0, overflow: c? c.scrollWidth > c.clientWidth+1 : null }; });
await p.screenshot({ path: '/downloads/rezq/JB-390-home-strip.png' });
// القائمة
await p.evaluate(() => { const el=document.querySelector('.menu-btn'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,700));
out.menu = await p.evaluate(() => { const rows=[...document.querySelectorAll('.menu-row')]; const last=rows[rows.length-1]; const lr=last?last.getBoundingClientRect():null; const nav=document.querySelector('.bottom-nav').getBoundingClientRect();
  return { last: last?last.textContent.trim():null, lastBottom: lr?Math.round(lr.bottom):null, navTop: Math.round(nav.top), clears: lr? Math.round(lr.bottom) <= Math.round(nav.top) : null }; });
await p.screenshot({ path: '/downloads/rezq/JC-390-menu.png' });
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
