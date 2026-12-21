import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4250,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4250/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,7000));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,900));
// كارت مختصر؟
const card = await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); return c.innerText.replace(/\n+/g,' | ').slice(0,200); });
console.log('CARD', card);
// وظيفة من الشيت فيها مكان مفصّل
const idx = await p.evaluate(()=>[...document.querySelectorAll('.sj-list .sj-card')].findIndex(c=>/المنطقة الحرة|الملاحة|عتاقة/.test(c.innerText)));
console.log('IDX', idx);
await p.evaluate((i)=>{ const c=[...document.querySelectorAll('.sj-list .sj-card')][i]; const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); }, idx);
await new Promise(r=>setTimeout(r,900));
const page = await p.evaluate(()=>document.body.innerText.slice(0,900).replace(/\n+/g,' | '));
console.log('JOBPAGE', page);
await p.screenshot({path:'/downloads/rezq/M1-jobpage-details.png', fullPage:true});
await b.close(); srv.close(); process.exit(0);
