import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3000));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,1000));
const info = await p.evaluate(() => ({
  total: (document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1],
  ver: document.querySelector('.made-ver')?.textContent,
  cardButtons: [...new Set([...document.querySelectorAll('.sj-card button, .sj-card a')].map(e=>e.textContent.trim()))].slice(0,8),
}));
await b.close();
console.log(JSON.stringify(info, null, 1));
