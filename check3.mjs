import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
const clicked = await p.evaluate(()=>{
  const els=[...document.querySelectorAll('button,a')];
  const el=els.find(e=>e.innerText.trim()==='الوظايف');
  if(el){ el.click(); return true;} return false;
});
console.log('clicked nav', clicked);
await new Promise(r=>setTimeout(r,1500));
const groups = await p.evaluate(()=>[...document.querySelectorAll('.sj-field')].map(f=>({
  label:(f.querySelector('.sj-label')||{}).textContent,
  opts:[...f.querySelectorAll('.sj-tile')].map(e=>e.innerText.replace(/\s+/g,' ').trim())
})));
console.log(JSON.stringify(groups,null,1));
await p.screenshot({ path:'/downloads/rezq/M1-local-areas.png' });
await b.close();
