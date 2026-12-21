import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4255,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4255/#/job/emp-RZ-1221-09',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,7000));
// نوصل لآخر الصفحة ونقيس آخر زرار والبار
const info = await p.evaluate(()=>{
  const nav=document.querySelector('.bottom-nav');
  const btns=[...document.querySelectorAll('button')].filter(x=>/حدّث التحقق|رجوع للوظايف|شارك الوظيفة/.test(x.innerText));
  const last=btns[btns.length-1];
  const r=last?last.getBoundingClientRect():null;
  window.scrollTo(0, document.body.scrollHeight);
  return { navPos: nav?getComputedStyle(nav).position:'none', navTopBeforeScroll: nav?Math.round(nav.getBoundingClientRect().top):null, lastBtn: last?last.innerText.trim():'', lastTop: r?Math.round(r.top):null };
});
console.log('BEFORE', JSON.stringify(info));
await new Promise(r=>setTimeout(r,500));
const after = await p.evaluate(()=>{
  const nav=document.querySelector('.bottom-nav');
  const navRect=nav?nav.getBoundingClientRect():null;
  const all=[...document.querySelectorAll('.file-group, .file-card > *')];
  let maxBottom=0; let which='';
  all.forEach(el=>{ const r=el.getBoundingClientRect(); if(r.bottom>maxBottom && r.height>0){ maxBottom=r.bottom; which=(el.className||el.tagName).toString().slice(0,30); } });
  return { navTop: navRect?Math.round(navRect.top):null, contentBottom: Math.round(maxBottom), which, gap: navRect?Math.round(navRect.top-maxBottom):null };
});
console.log('AFTER_SCROLL', JSON.stringify(after));
await p.screenshot({path:'/downloads/rezq/U1-390-bottom.png'});
await b.close(); srv.close(); process.exit(0);
