import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true });
await p.goto('http://localhost:4182/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('تقديماتي')); b.click(); });
await new Promise(r=>setTimeout(r,600));
const out = await p.evaluate(()=>{
  const hero = document.querySelector('.sj-hero').getBoundingClientRect();
  const t = document.querySelector('.ft-title').getBoundingClientRect();
  const cs = getComputedStyle(document.querySelector('.ft-title'));
  const head = document.querySelector('.ft-head').getBoundingClientRect();
  return { scrollY: window.scrollY, hero: {top:hero.top, bottom:hero.bottom}, head: {top: head.top}, title: {top:t.top, bottom:t.bottom}, mt: cs.marginTop, lh: cs.lineHeight, fs: cs.fontSize, z: getComputedStyle(document.querySelector('.sj-hero')).zIndex, pos: getComputedStyle(document.querySelector('.sj-hero')).position };
});
console.log(JSON.stringify(out,null,1));
await b.close();
