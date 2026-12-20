import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
p.on('pageerror', e=>console.log('PAGEERROR:', String(e).slice(0,150)));
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
const wait = (ms=600)=>new Promise(r=>setTimeout(r,ms));
await p.goto('http://localhost:4211/', { waitUntil:'networkidle0' });
await wait(1000);
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await wait(800);
const state = ()=>p.evaluate(()=>({
  count: document.querySelector('.file-count b')?.textContent,
  label: document.querySelector('.file-refresh-when')?.textContent,
  newest: [...document.querySelectorAll('.sj-list .sj-title')].slice(0,2).map(n=>n.textContent.trim()),
  chips: [...document.querySelectorAll('.hchip')].map(n=>n.textContent.trim()).slice(0,4)
}));
console.log('BEFORE:', JSON.stringify(await state()));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='تحديث'); if(b) b.click(); });
await wait(4000);
console.log('AFTER:', JSON.stringify(await state()));
await p.screenshot({ path:'/downloads/rezq/F1-after-sheet-refresh.png' });
await p.evaluate(()=>{ const x=document.querySelector('.notif-bell'); if(x) x.click(); });
await wait(800);
console.log('NOTIFS:', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.notif-row')].map(n=>n.textContent.trim().slice(0,90)))));
await p.screenshot({ path:'/downloads/rezq/F2-notif-sheet-job.png' });
await b.close();
