import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
// نحاكي الخدمة واقعة: بنقطع script.google.com
await p.setRequestInterception(true);
p.on('request', r => { if (r.url().includes('script.google')) r.abort(); else r.continue(); });
const t0=Date.now();
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,4000));
const s1 = await p.evaluate(()=>({total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], label:(document.body.innerText.match(/آخر تحديث[^·]{0,22}|مش قادرين[^·]{0,30}/)||[''])[0]}));
console.log('SHEET DOWN @4s', JSON.stringify(s1), 'ms', Date.now()-t0);
await new Promise(r=>setTimeout(r,30000));
const s2 = await p.evaluate(()=>({total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], label:(document.body.innerText.match(/آخر تحديث[^·]{0,22}|مش قادرين[^·]{0,40}/)||[''])[0]}));
console.log('SHEET DOWN @34s (after retries)', JSON.stringify(s2));
await p.screenshot({path:'/downloads/rezq/U1-offline-sheet.png'});
await b.close();
