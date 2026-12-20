import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
const wait = (ms=500)=>new Promise(r=>setTimeout(r,ms));
await p.goto('http://localhost:4181/', { waitUntil:'networkidle0' });
await wait(900);
await p.screenshot({ path:'/downloads/rezq/80-onboarding.png' });
// اقفل الترحيب
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await wait(500);
await p.screenshot({ path:'/downloads/rezq/81-home.png', fullPage:true });
async function openMenu(item) {
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('القائمة')); if(b) b.click(); });
  await wait(450);
  if (!item) return;
  await p.evaluate((t)=>{ const r=[...document.querySelectorAll('.menu-row')].find(n=>n.textContent.trim()===t); if(r) r.click(); }, item);
  await wait(700);
}
await openMenu(null);
await p.screenshot({ path:'/downloads/rezq/82-menu.png' });
await p.evaluate(()=>{ const c=document.querySelector('.menu-close'); if(c) c.click(); });
await wait(400);
// الوظايف + الفلاتر
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('الوظايف')); if(b) b.click(); });
await wait(700);
await p.screenshot({ path:'/downloads/rezq/83-jobs.png', fullPage:true });
// شغلني
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('شغلني')); if(b) b.click(); });
await wait(700);
await p.screenshot({ path:'/downloads/rezq/84-shaglny.png', fullPage:true });
// تتبع وظيفتي
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('تقديماتي')); if(b) b.click(); });
await wait(700);
await p.screenshot({ path:'/downloads/rezq/85-follow-current.png', fullPage:true });
await p.evaluate(()=>{ const t=[...document.querySelectorAll('.ft-tab')][1]; if(t) t.click(); });
await wait(400);
await p.screenshot({ path:'/downloads/rezq/86-follow-past.png' });
// الصفحات من القائمة
for (const [item, file] of [['أسئلة شائعة','87-faq.png'], ['ثبّت التطبيق','88-install.png'], ['تواصل معنا','89-contact.png'], ['سياسة الخصوصية','91-privacy.png']]) {
  await openMenu(item);
  await p.screenshot({ path:'/downloads/rezq/'+file, fullPage:true });
}
// الوضع الليلي
await openMenu(null);
await p.evaluate(()=>{ const r=[...document.querySelectorAll('.menu-row')].find(n=>n.textContent.includes('الوضع الليلي')); if(r) r.click(); });
await wait(500);
await p.evaluate(()=>{ const c=document.querySelector('.menu-close'); if(c) c.click(); });
await wait(400);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('الرئيسية')); if(b) b.click(); });
await wait(600);
await p.screenshot({ path:'/downloads/rezq/92-dark-home.png' });
console.log('done');
await b.close();
