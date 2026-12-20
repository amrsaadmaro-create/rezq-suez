import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout: 45000 });
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
let inp = null;
for (let i=0;i<10 && !inp;i++){ await new Promise(r=>setTimeout(r,800)); inp = await p.$('input[type="text"]') || await p.$('input'); }
if (!inp) { console.log('no input'); await p.screenshot({path:'/downloads/rezq/N3-live-midea-search.png'}); await b.close(); process.exit(0); }
await inp.click();
await inp.type('Midea', { delay: 60 });
await new Promise(r=>setTimeout(r,1800));
const res = await p.evaluate(()=>{
  const t=document.body.innerText.replace(/\s+/g,' ');
  const i=t.indexOf('Midea');
  return { found: i>=0, around: i>=0 ? t.slice(Math.max(0,i-300), i+300) : t.slice(0,300) };
});
console.log(JSON.stringify(res));
await p.evaluate(()=>window.scrollTo(0,0));
await p.screenshot({ path:'/downloads/rezq/N3-live-midea-search.png' });
await b.close();
