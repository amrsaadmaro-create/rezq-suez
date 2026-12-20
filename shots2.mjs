import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:900, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
// filters
await p.evaluate(()=>{ const g=[...document.querySelectorAll('.file-group-label')].find(n=>n.textContent.trim()==='الفلترة'); if(g) g.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/36-filters-boxes.png' });
// شغلني form
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='شغلني'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='اعرض نفسك'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,700));
const height = await p.evaluate(()=>document.documentElement.scrollHeight);
console.log('shaglny height:', height);
await p.evaluate(()=>window.scrollTo(0,0));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/37-shaglny-1.png' });
await p.evaluate(()=>window.scrollTo(0, 850));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/38-shaglny-2.png' });
await p.evaluate(()=>window.scrollTo(0, 1700));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/39-shaglny-3.png' });
await b.close();
