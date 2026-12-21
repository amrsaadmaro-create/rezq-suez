import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
async function run(block){
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
  if (block){ const cdp = await p.target().createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setBlockedURLs', { urls: ['*script.google.com*','*script.googleusercontent.com*'] }); }
  const t0=Date.now();
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout:45000 });
  await new Promise(r=>setTimeout(r,9000));
  const out = await p.evaluate(()=>({total:(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1], label:(document.body.innerText.match(/آخر تحديث[^·]{0,22}|مش قادرين[^·]{0,40}/)||[''])[0]}));
  console.log(block?'SHEET-BLOCKED':'NORMAL', JSON.stringify(out), 'ms', Date.now()-t0);
  if (block) await p.screenshot({path:'/downloads/rezq/V1-live-sheet-down.png'});
  else await p.screenshot({path:'/downloads/rezq/V2-live-normal.png'});
  await p.close();
}
await run(false);
await run(true);
await b.close();
