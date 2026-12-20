import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/70-home.png' });
const nav = await p.evaluate(()=>[...document.querySelectorAll('.bottom-nav .bn-label')].map(n=>n.textContent.trim()));
console.log('NAV:', JSON.stringify(nav));
// jobs section
await p.evaluate(()=>{ const g=[...document.querySelectorAll('.file-group-label')].find(n=>n.textContent.trim()==='الوظايف'); if(g) g.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/71-jobs.png' });
// menu
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('القائمة')); if(b) b.click(); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path:'/downloads/rezq/72-menu.png' });
await b.close();
