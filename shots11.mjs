import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
p.on('pageerror', e=>console.log('PAGEERROR:', String(e).slice(0,150)));
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
const wait = (ms=600)=>new Promise(r=>setTimeout(r,ms));
await p.goto('http://localhost:4202/', { waitUntil:'networkidle0' });
await wait(900);
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await wait(700);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('الوظايف')); if(b) b.click(); });
await wait(900);
console.log('footer count:', await p.evaluate(()=>document.querySelectorAll('.made-by').length));
// انزل لآخر الصفحة
await p.evaluate(()=>window.scrollTo(0, document.body.scrollHeight));
await wait(800);
await p.screenshot({ path:'/downloads/rezq/C1-jobs-footer.png' });
await b.close();
console.log('ok');
