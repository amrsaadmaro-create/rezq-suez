import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
// default filter state screenshot
const counts = await p.evaluate(()=>[...document.querySelectorAll('.sj-frow')].slice(0,7).map(n=>n.textContent.trim()));
console.log('AREA ROWS:', JSON.stringify(counts));
await p.evaluate(()=>{ const g=[...document.querySelectorAll('.file-group-label')].find(n=>n.textContent.trim()==='الفلترة'); if(g) g.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/24-filters-default.png' });
// بياناتي experience section
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const has = await p.evaluate(()=>({ textarea: !!document.querySelector('.sj-textarea'), steppers: document.querySelectorAll('.sj-stepper').length, labels: [...document.querySelectorAll('.sj-stepper .file-label')].map(n=>n.textContent.trim()) }));
console.log('EXPERIENCE UI:', JSON.stringify(has));
await p.evaluate(()=>{ const el=document.querySelector('.sj-textarea'); if(el) el.scrollIntoView({block:'center'}); });
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/25-experience-360.png' });
await b.close();
