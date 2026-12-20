import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
p.on('pageerror', e=>console.log('PAGEERROR', String(e).slice(0,200)));
p.on('console', m=>{ if(m.type()==='error') console.log('CONSOLEERR', m.text().slice(0,200)); });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
await inp.click(); await inp.type('ذهب سيناء',{delay:35});
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1500));
const before = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,260));
console.log('BEFORE', before);
const clicked = await p.evaluate(()=>{
  const btns=[...document.querySelectorAll('button')].filter(e=>e.innerText.trim()==='قدّم من التطبيق');
  if(!btns.length) return 'none';
  btns[0].scrollIntoView({block:'center'});
  btns[0].click();
  return btns.length;
});
console.log('clicked', clicked);
await new Promise(r=>setTimeout(r,1800));
const after = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,400));
console.log('AFTER', after);
await p.screenshot({path:'/downloads/rezq/Q3-debug-jobpage.png'});
await b.close();
