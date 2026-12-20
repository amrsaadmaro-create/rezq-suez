import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,300));
async function openMenu(item) {
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('القائمة')); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,400));
  await p.evaluate((t)=>{ const r=[...document.querySelectorAll('.menu-row')].find(n=>n.textContent.trim()===t); if(r) r.click(); }, item);
  await new Promise(r=>setTimeout(r,600));
}
await openMenu('ثبّت التطبيق');
await p.screenshot({ path:'/downloads/rezq/75-install.png' });
await openMenu('أسئلة شائعة');
await p.evaluate(()=>{ const q=[...document.querySelectorAll('.faq-q')][1]; if(q) q.click(); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/76-faq.png' });
const faq = await p.evaluate(()=>({ cards: document.querySelectorAll('.faq-card').length, open: document.querySelectorAll('.faq-card.is-open').length }));
console.log('FAQ:', JSON.stringify(faq));
await b.close();
