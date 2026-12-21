import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4228,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:360,height:800,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4228/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,6500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
// نوسّع القايمة كلها ونجيب أسماء الشركات اللي كانت طويلة
for(let k=0;k<20;k++){ const m=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/شوف المزيد|وظايف كمان|المزيد/.test(e.innerText)); if(b){b.click(); return true;} return false;}); if(!m) break; await new Promise(r=>setTimeout(r,250)); }
const names = await p.evaluate(()=>[...document.querySelectorAll('.sj-list .sj-company')].map(e=>e.innerText));
const uniq=[...new Set(names)];
console.log('COUNT', names.length);
console.log('LONGEST', JSON.stringify(uniq.sort((a,b)=>b.length-a.length).slice(0,8)));
console.log('CHINESE', JSON.stringify(uniq.filter(n=>/ملابس/.test(n))));
await b.close(); srv.close(); process.exit(0);
