import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4254,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4254/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,6500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,900));
// أي لينك لشيت جوجل في الصفحة؟
const scan = async ()=>p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/docs\.google\.com/.test(h)));
console.log('LIST_SHEET_LINKS', JSON.stringify(await scan()));
await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); });
await new Promise(r=>setTimeout(r,900));
console.log('JOB_SHEET_LINKS', JSON.stringify(await scan()));
await p.screenshot({path:'/downloads/rezq/R1-jobpage-390.png'});
// لابتوب ١٩٢٠
await p.setViewport({width:1920,height:1000,deviceScaleFactor:1});
await new Promise(r=>setTimeout(r,700));
console.log('ROOT_W', await p.evaluate(()=>{ const r=document.getElementById('root'); return r?Math.round(r.getBoundingClientRect().width):null; }));
console.log('COLS', await p.evaluate(()=>{ const l=document.querySelector('.sj-list'); return l?getComputedStyle(l).gridTemplateColumns:null; }));
await p.screenshot({path:'/downloads/rezq/R2-jobpage-1920.png'});
// كروت وظايف زيها
await p.evaluate(()=>{ const el=[...document.querySelectorAll('h2')].find(e=>/وظايف زيها/.test(e.innerText)); if(el) el.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:'/downloads/rezq/R3-similar-1920.png'});
await b.close(); srv.close(); process.exit(0);
