import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,8000));
const probe = ()=>p.evaluate(()=>{ const el=document.querySelector('.update-bar'); const r=el.getBoundingClientRect(); return {top:Math.round(r.top), h:Math.round(r.height), hscroll: document.documentElement.scrollWidth>document.documentElement.clientWidth+1, label:(el.innerText||'').replace(/\s+/g,' ')}; });
console.log('HOME', JSON.stringify(await probe()));
await p.evaluate(()=>window.scrollTo(0,1500)); await new Promise(r=>setTimeout(r,500));
console.log('HOME-SCROLL', JSON.stringify(await probe()));
await p.screenshot({path:'/downloads/rezq/W3-bar-home-scrolled.png'});
// صفحة وظيفة
await p.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,300));
let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
await inp.click(); await inp.type('شيف',{delay:30}); await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{ const cards=[...document.querySelectorAll('.sj-card')]; const c=cards[0]; if(c){ const b=[...c.querySelectorAll('button')].pop(); if(b) b.click(); } });
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>window.scrollTo(0,900)); await new Promise(r=>setTimeout(r,500));
console.log('JOB-SCROLL', JSON.stringify(await probe()));
await p.screenshot({path:'/downloads/rezq/W4-bar-job-scrolled.png'});
await b.close();
