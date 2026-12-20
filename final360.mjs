import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1400, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
const head = await p.evaluate(()=>({ docW: document.documentElement.scrollWidth, overflow: document.documentElement.scrollWidth>360 }));
console.log('HOME:', JSON.stringify(head));
await p.screenshot({ path:'/downloads/rezq/27-header-360.png' });
// بياناتي
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const form = await p.evaluate(()=>({ overflow: document.documentElement.scrollWidth>360, fields: document.querySelectorAll('.sj-form > .sj-field').length }));
console.log('بياناتي:', JSON.stringify(form));
await p.screenshot({ path:'/downloads/rezq/28-data-360.png', fullPage:false });
// سيرتي
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='سيرتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
await p.screenshot({ path:'/downloads/rezq/29-cv-360.png' });
await b.close();
