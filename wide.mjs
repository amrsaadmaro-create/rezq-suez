import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:1920,height:1000,deviceScaleFactor:1});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
for (const [name,label] of [['register','بياناتي'],['follow','تقديماتي'],['employer','للشركات']]) {
  await p.evaluate(()=>{ const m=[...document.querySelectorAll('button.bn')].find(x=>/القائمة/.test(x.innerText)); if(m) m.click(); });
  await new Promise(r=>setTimeout(r,800));
  await p.evaluate((l)=>{ const el=[...document.querySelectorAll('.menu-sheet button, .menu-sheet a')].find(x=>x.innerText.trim()===l); if(el) el.click(); }, label);
  await new Promise(r=>setTimeout(r,1100));
  await p.screenshot({path:`/downloads/rezq/T-1920-${name}.png`});
}
console.log('done');
await b.close(); process.exit(0);
