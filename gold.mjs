import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout: 45000 });
await new Promise(r=>setTimeout(r,11000));
let inp=null;
for(let i=0;i<15 && !inp;i++){ inp = await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,700)); }
if(!inp){ console.log('NO INPUT'); await b.close(); process.exit(0); }
await inp.click(); await inp.type('ذهب سيناء', { delay: 60 });
await new Promise(r=>setTimeout(r,2000));
const t = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
const i=t.indexOf('ذهب سيناء');
console.log('FOUND:', i>=0 ? t.slice(Math.max(0,i-230), i+300) : 'MISSING');
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>window.scrollTo(0,0));
await p.evaluate(()=>window.scrollBy(0,520));
await new Promise(r=>setTimeout(r,600));
await p.screenshot({ path:'/downloads/rezq/P3-review-gold.png' });
await b.close();
