import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const cdp = await p.target().createCDPSession();
await cdp.send('Network.enable');
// 4G بطيء واقعي: 1.6 ميجا
await cdp.send('Network.emulateNetworkConditions', { offline:false, latency:150, downloadThroughput: 1600*1024/8, uploadThroughput: 700*1024/8 });
const t0=Date.now();
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await p.waitForFunction(()=>document.body.innerText.includes('وظيفة'), {timeout:30000}).catch(()=>{});
const t1=Date.now()-t0;
await new Promise(r=>setTimeout(r,9000));
const info = await p.evaluate(()=>{
  const nav = performance.getEntriesByType('navigation')[0]||{};
  const res = performance.getEntriesByType('resource');
  const js = res.filter(r=>r.name.endsWith('.js')).reduce((s,r)=>s+(r.transferSize||0),0);
  const sheet = res.filter(r=>r.name.includes('script.google')).reduce((s,r)=>s+(r.transferSize||0),0);
  const fonts = res.filter(r=>r.name.includes('.woff')).reduce((s,r)=>s+(r.transferSize||0),0);
  return { total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], kb:{js:Math.round(js/1024), sheet:Math.round(sheet/1024), fonts:Math.round(fonts/1024)}, navMs: Math.round(nav.duration||0) };
});
console.log('4G-slow firstContent ms', t1, JSON.stringify(info));
await b.close();
