import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4360,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; const net=[];
p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
p.on('request', r => { if (/web3forms|googleapis|script\.google/.test(r.url())) net.push(r.url().slice(0,90)); });
p.on('response', async r => { if (/web3forms/.test(r.url())) net.push('RESP '+r.status()+' '+r.url().slice(0,60)); });
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'تجربة — للاختبار', phone:'01000000000', edu:'مؤهل عالي', years:'1', fields:['هندسة'], area:'السويس', exp:[], certs:'', done:true })); } catch(e){} });
await p.goto('http://127.0.0.1:4360/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2400));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
const out={};
// انشر
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/انشر نفسك/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/انشر إعلاني/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,9000));
out.afterPublish = await p.evaluate(() => ({ note: document.querySelector('.file-caption')?.textContent,
  published: !!document.querySelector('.seeker-published'), code: document.querySelector('.seeker-code b')?.textContent,
  listCards: [...document.querySelectorAll('.seeker-list .seeker-name')].map(e=>e.textContent), error: document.querySelector('.sj-empty-red')?.textContent }));
out.net = net;
await p.screenshot({ path: '/downloads/rezq/NA-390-seekers-published.png' });
// اشيل
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/اشيل إعلاني/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,9000));
out.afterRemove = await p.evaluate(() => ({ published: !!document.querySelector('.seeker-published'), listCards: [...document.querySelectorAll('.seeker-list .seeker-name')].map(e=>e.textContent),
  empty: document.querySelector('.seeker-empty')?.textContent, stored: JSON.parse(localStorage.getItem('rezq.seeklist.v1')||'[]').length }));
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
