import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
const errs=[]; const reqs=[];
p.on('console', m=>{ if(m.type()==='error') errs.push(m.text().slice(0,140)); });
p.on('request', r=>reqs.push(r.url()));
p.on('requestfailed', r=>errs.push('FAILED '+r.url().slice(0,100)));
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const t0=Date.now();
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout: 45000 });
await p.waitForFunction(()=>document.body.innerText.includes('وظيفة'), {timeout:20000}).catch(()=>{});
console.log('firstContentful(ms)', Date.now()-t0);
await new Promise(r=>setTimeout(r,8000));
console.log('BASIC', JSON.stringify(await p.evaluate(()=>({
  hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  total: (document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1],
  domNodes: document.getElementsByTagName('*').length,
  transferKB: Math.round(performance.getEntriesByType('resource').reduce((s,r)=>s+(r.transferSize||0),0)/1024),
  navMs: performance.getEntriesByType('navigation')[0] ? Math.round(performance.getEntriesByType('navigation')[0].duration) : null
}))));
console.log('REQS', reqs.length, JSON.stringify([...new Set(reqs.filter(u=>!u.includes('amrsaadmaro-create.github.io')).map(u=>u.split('/')[2]))]));
console.log('ERRS', JSON.stringify(errs.slice(0,6)));
await p.screenshot({ path:'/downloads/rezq/Q1-audit-360.png' });
await p.evaluate(()=>window.scrollBy(0,340)); await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path:'/downloads/rezq/Q2-audit-360-filters.png' });
await b.close();
