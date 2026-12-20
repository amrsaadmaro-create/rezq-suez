import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,8000));
let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
await inp.click(); await inp.type('تراخيص الأراضي',{delay:35});
await new Promise(r=>setTimeout(r,1300));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1300));
console.log('CARD', JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.sj-card'); return [...c.querySelectorAll('a,button')].map(e=>({t:e.innerText.trim().slice(0,26),h:(e.getAttribute('href')||'').slice(0,50)}));})));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>e.innerText.trim()==='التفاصيل والتقديم'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1500));
console.log('PAGE', JSON.stringify(await p.evaluate(()=>({onJob: document.body.innerText.includes('قدّم على الوظيفة'), links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')||'').filter(h=>/^https?:|^tel:|^mailto:/.test(h)&&!h.includes('localhost')).slice(0,4)}))));
await p.screenshot({path:'/downloads/rezq/R2-local-linkjob.png'});
await b.close();
