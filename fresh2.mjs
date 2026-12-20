import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,6500));
const info = await p.evaluate(()=>{
  const txt = document.body.innerText.replace(/\s+/g,' ');
  const m = txt.match(/(\d+)\s*وظيفة/);
  return { total: m?m[1]:null, label:(txt.match(/آخر تحديث[^·]{0,18}/)||[''])[0], dup: (txt.match(/قدّم من التطبيق/g)||[]).length };
});
console.log(JSON.stringify(info));
await p.screenshot({ path:'/downloads/rezq/K1-local-fresh.png' });
await p.evaluate(()=>window.scrollBy(0,430));
await new Promise(r=>setTimeout(r,600));
await p.screenshot({ path:'/downloads/rezq/K2-local-cards.png' });
await b.close();
