import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,100)));
const cdp = await p.target().createCDPSession();
// شبكة 3G بطيئة
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline:false, latency:300, downloadThroughput: 400*1024/8, uploadThroughput: 400*1024/8 });
const t0=Date.now();
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await p.waitForFunction(()=>document.body.innerText.includes('وظيفة'), {timeout:30000}).catch(()=>{});
console.log('3G first content ms', Date.now()-t0);
await new Promise(r=>setTimeout(r,12000));
const st = await p.evaluate(()=>({total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], empty: document.body.innerText.trim().length<50}));
console.log('3G state', JSON.stringify(st));
// 3 ريفريش ورا بعض
for (let i=0;i<3;i++){ await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/تحديث/.test(e.innerText)); if(b) b.click();}); await new Promise(r=>setTimeout(r,2500)); }
console.log('after 3 refreshes', JSON.stringify(await p.evaluate(()=>({total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], label:(document.body.innerText.match(/آخر تحديث[^·]{0,20}|مش قادرين[^·]{0,30}/)||[''])[0]}))));
// 10 وظايف ورا بعض
await cdp.send('Network.emulateNetworkConditions', { offline:false, latency:20, downloadThroughput: 2*1024*1024, uploadThroughput: 1024*1024 });
let opened=0, crashes=0;
for (let i=0;i<10;i++){
  const ok = await p.evaluate((idx)=>{
    const cards=[...document.querySelectorAll('.sj-card')];
    const card=cards[idx % Math.max(cards.length,1)];
    if(!card) return false;
    const b=[...card.querySelectorAll('button')].pop();
    if(!b) return false; b.click(); return true;
  }, i);
  await new Promise(r=>setTimeout(r,700));
  const onJob = await p.evaluate(()=>document.body.innerText.includes('قدّم على الوظيفة') || document.body.innerText.includes('وظايف زيها'));
  if (ok && onJob) opened++;
  const back = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/رجوع للوظايف/.test(e.innerText)); if(b){b.click(); return true;} return false; });
  await new Promise(r=>setTimeout(r,500));
}
console.log('opened job pages', opened, '/10; pageerrors', errs.length, JSON.stringify(errs.slice(0,3)));
await b.close();
