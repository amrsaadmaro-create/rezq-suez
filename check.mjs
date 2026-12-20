import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
const info = await p.evaluate(()=>{
  const t = document.body.innerText.replace(/\s+/g,' ');
  const m = t.match(/(\d+)\s*وظيفة/);
  const tiles = [...document.querySelectorAll('.sj-tile')].map(e=>e.innerText.replace(/\s+/g,' ').trim());
  return { total: m?m[1]:null, tiles: tiles.slice(0,40) };
});
console.log(JSON.stringify(info,null,1));
await b.close();
