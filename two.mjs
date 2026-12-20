import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
// dismiss onboarding if present
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,400));
await p.evaluate(()=>window.scrollTo(0,0));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/60-home-top.png' });
const tiles = await p.evaluate(()=>{ const t=document.querySelector('.sj-tile'); if(!t) return null; const r=t.getBoundingClientRect(); return {w:Math.round(r.width), h:Math.round(r.height), radius:getComputedStyle(t).borderRadius}; });
console.log('TILE:', JSON.stringify(tiles));
await p.evaluate(()=>{ const g=[...document.querySelectorAll('.file-group-label')].find(n=>n.textContent.trim()==='الوظايف'); if(g) g.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/61-jobs-list.png' });
await b.close();
