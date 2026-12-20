import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/#/jobs', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
const info = await p.evaluate(()=>{
  const t = document.body.innerText.replace(/\s+/g,' ');
  const m = t.match(/(\d+)\s*وظيفة/);
  const groups = [...document.querySelectorAll('.sj-field')].map(f=>({
    label: (f.querySelector('.sj-label')||{}).textContent,
    opts: [...f.querySelectorAll('.sj-tile')].map(e=>e.innerText.replace(/\s+/g,' ').trim())
  }));
  return { total: m?m[1]:null, groups };
});
console.log(JSON.stringify(info,null,1));
await p.screenshot({ path:'/downloads/rezq/L1-local-filters.png' });
// البحث باسم Midea
const input = await p.$('input[type="search"], input[type="text"]');
if (input) { await input.click(); await input.type('Midea'); await new Promise(r=>setTimeout(r,1200)); }
const after = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,600));
console.log('SEARCH:', after);
await p.screenshot({ path:'/downloads/rezq/L2-local-midea.png' });
await b.close();
