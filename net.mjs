import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
const cdp = await p.target().createCDPSession();
// ١) إنترنت بطيء جدًا (Slow 3G)
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false, latency:1200, downloadThroughput:50*1024/8, uploadThroughput:20*1024/8});
await p.reload({waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,12000));
const slow = await p.evaluate(()=>({ cards: document.querySelectorAll('.sj-list .sj-card').length, text: document.body.innerText.slice(0,80).replace(/\n/g,' | ') }));
console.log('SLOW', JSON.stringify(slow));
// ٢) أوفلاين خالص
await cdp.send('Network.emulateNetworkConditions',{offline:true, latency:0, downloadThroughput:0, uploadThroughput:0});
await p.reload({waitUntil:'domcontentloaded'}).catch(()=>{});
await new Promise(r=>setTimeout(r,6000));
const offline = await p.evaluate(()=>({ cards: document.querySelectorAll('.sj-list .sj-card').length, text: document.body.innerText.slice(0,120).replace(/\n/g,' | ') })).catch(e=>({err:String(e)}));
console.log('OFFLINE', JSON.stringify(offline));
await p.screenshot({path:'/downloads/rezq/E1-offline.png'});
await cdp.send('Network.emulateNetworkConditions',{offline:false, latency:0, downloadThroughput:-1, uploadThroughput:-1});
console.log('ERRS', errs.join('|').slice(0,200));
await b.close(); process.exit(0);
