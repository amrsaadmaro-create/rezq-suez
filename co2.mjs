import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,8000));
let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
await inp.click(); await p.keyboard.type('ملابس',{delay:40});
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1300));
console.log('NAMES', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.sj-list .sj-company')].map(e=>({t:e.innerText,h:Math.round(e.getBoundingClientRect().height)})).slice(0,4))));
await p.evaluate(()=>{ const c=document.querySelector('.sj-list'); if(c) c.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:'/downloads/rezq/AA2-short-company.png'});
await b.close();
