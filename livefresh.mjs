import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout: 45000 });
await new Promise(r=>setTimeout(r,8000));
const info = await p.evaluate(()=>{
  const txt = document.body.innerText.replace(/\s+/g,' ');
  const m = txt.match(/(\d+)\s*وظيفة/);
  return { total: m ? m[1] : null, label:(txt.match(/آخر تحديث[^·]{0,18}/)||[''])[0], bundle: [...document.querySelectorAll('script')].map(s=>s.src).filter(Boolean).join(',') };
});
console.log(JSON.stringify(info));
await p.screenshot({ path:'/downloads/rezq/J1-live-fresh.png' });
await p.evaluate(()=>window.scrollBy(0,400));
await new Promise(r=>setTimeout(r,600));
await p.screenshot({ path:'/downloads/rezq/J2-live-fresh-areas.png' });
await b.close();
