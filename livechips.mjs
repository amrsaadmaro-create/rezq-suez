import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3000));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,1000));
const info = await p.evaluate(() => {
  const strip = document.querySelector('.chip-strip');
  const cs = getComputedStyle(strip);
  const chips = [...strip.querySelectorAll('.hchip')];
  const tops = [...new Set(chips.map(c=>Math.round(c.getBoundingClientRect().top)))];
  return { cols: cs.gridTemplateColumns.split(' ').length, overflowX: strip.scrollWidth > strip.clientWidth + 1,
    count: chips.length, rows: tops.length, perRow: chips.filter(c=>Math.round(c.getBoundingClientRect().top)===tops[0]).length,
    ver: document.querySelector('.made-ver')?.textContent,
    label: document.querySelector('.update-when')?.textContent,
    total: (document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1] };
});
await p.evaluate(() => document.querySelector('.chip-strip').scrollIntoView({block:'center'}));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path: '/downloads/rezq/N1-live-390-chips.png' });
await b.close();
console.log(JSON.stringify(info, null, 1));
