import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:900, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
const info = await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.sj-list .sj-card')];
  const withIcon = cards.filter(c=>c.querySelector('.sj-card-icon svg')).length;
  const rowIcons = document.querySelectorAll('.sj-frow-name svg').length;
  const small = [...document.querySelectorAll('.sj-list .sj-card button, .sj-list .sj-card a')].filter(n=>{const r=n.getBoundingClientRect(); return r.height>0 && r.height<40;}).map(n=>({t:n.textContent.trim().slice(0,18), h:Math.round(n.getBoundingClientRect().height)}));
  return { cards: cards.length, withIcon, rowIcons, smallTargets: small.slice(0,6), smallCount: small.length };
});
console.log(JSON.stringify(info,null,1));
await p.evaluate(()=>{ const el=document.querySelector('.sj-list'); if(el) el.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/17-icons-360.png' });
await b.close();
