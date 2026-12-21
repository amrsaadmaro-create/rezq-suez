import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,8000));
const s1 = await p.evaluate(()=>({ badge: (document.querySelector('.notif-dot')||{}).textContent || null, lastUpdate: (document.querySelector('.sj-last-update')||{}).textContent || null, visit: localStorage.getItem('rezq.lastvisit.v1') }));
console.log('FRESH', JSON.stringify(s1));
await p.screenshot({path:'/downloads/rezq/S1-bell-before.png'});
// نحاكي: آخر زيارة من ساعة + وظيفتين جداد
await p.evaluate(()=>{
  const first = JSON.parse(localStorage.getItem('rezq.jobfirstseen.v1')||'{}');
  const ids = Object.keys(first);
  localStorage.setItem('rezq.lastvisit.v1', String(Date.now()-3600000));
  for (const id of ids.slice(0,3)) first[id] = Date.now()-60000; // ٣ وظايف «جديدة» بعد الزيارة
  localStorage.setItem('rezq.jobfirstseen.v1', JSON.stringify(first));
});
await p.reload({waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,7000));
const s2 = await p.evaluate(()=>({ badge: (document.querySelector('.notif-dot')||{}).textContent || null }));
console.log('AFTER-NEW', JSON.stringify(s2));
await p.evaluate(()=>{ const b=document.querySelector('.notif-bell'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1200));
const s3 = await p.evaluate(()=>({ badgeAfterOpen: (document.querySelector('.notif-dot')||{}).textContent || null, visit: localStorage.getItem('rezq.lastvisit.v1') }));
console.log('AFTER-CLICK', JSON.stringify(s3));
await p.evaluate(()=>{ const c=document.querySelector('.notif-close, [aria-label*=إغلاق]'); if(c) c.click(); });
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/rezq/S2-bell-after.png'});
await b.close();
