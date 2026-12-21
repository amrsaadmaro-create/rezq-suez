import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const START=Number(process.argv[2]||0), END=Number(process.argv[3]||90);
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4226,r));
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
if (process.argv[4]==='legacy') await p.evaluateOnNewDocument(()=>{ window.__legacyProfile = true; });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true');
  if (window.__legacyProfile) localStorage.setItem('rezq.profile.v2', JSON.stringify({name:'عمرو سعد',phone:'01554888862',qualification:'بكالوريوس',military:'معافى',gender:'ذكر',experience:'عندي خبرة',area:'السويس'}));
}catch(e){} });
let msgs=[];
p.on('console', m=>{ const t=m.text(); if(!/deprecated/.test(t)) msgs.push(t.slice(0,400)); });
p.on('pageerror', e=>msgs.push('PAGEERROR '+String(e).slice(0,400)));
const expand = async ()=>{ for(let k=0;k<25;k++){ const m=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/شوف المزيد|وظايف كمان|المزيد/.test(e.innerText)); if(b){b.click(); return true;} return false;}); if(!m) break; await new Promise(r=>setTimeout(r,250)); } };
await p.goto('http://localhost:4226/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,6500));
// نروح تبويب الوظايف
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
await expand();
const total = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
console.log('cards', total);
const bad=[];
for (let i=START; i<Math.min(END,total); i++){
  msgs=[];
  const info = await p.evaluate((idx)=>{
    const cards=[...document.querySelectorAll('.sj-list .sj-card')];
    const c=cards[idx]; if(!c) return null;
    const t=(c.querySelector('.sj-title')||{}).innerText||'';
    const co=(c.querySelector('.sj-company')||{}).innerText||'';
    const btns=[...c.querySelectorAll('button')];
    const target = btns.find(b=>/التفاصيل والتقديم|افتح/.test(b.innerText)) || btns[btns.length-1];
    if(target) target.click();
    return {title:t, company:co, clicked:!!target};
  }, i);
  if(!info){ console.log('stopped at', i); break; }
  await new Promise(r=>setTimeout(r,520));
  const state = await p.evaluate(()=>({ crashed: document.body.innerText.includes('حصلت فيها مشكلة'), jobPage: document.body.innerText.includes('قدّم على الوظيفة')||document.body.innerText.includes('التقديم بالتليفون') }));
  if(state.crashed || !state.jobPage) bad.push({...info, state, err: msgs.filter(m=>/خطأ في الصفحة|PAGEERROR/.test(m)).join(' || ').slice(0,400)});
  await p.evaluate(()=>{ const btns=[...document.querySelectorAll('button')]; const b=btns.find(e=>/رجوع للوظايف/.test(e.innerText)) || btns.find(e=>/حاول تاني/.test(e.innerText)); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,240));
}
console.log('BAD', JSON.stringify(bad,null,1).slice(0,3000));
await b.close(); srv.close(); process.exit(0);
