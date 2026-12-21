import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout:45000 });
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const c=document.querySelector('.sj-card'); const btns=[...c.querySelectorAll('button')]; btns[btns.length-1].click(); });
await new Promise(r=>setTimeout(r,1800));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/خطوة بخطوة/.test(e.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,900));
const all = await p.evaluate(()=>({
  steps: (document.body.innerText.match(/خطوة \d من 3[^\n]{0,25}/g)||[]),
  buttons: [...document.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(Boolean),
  inputs: [...document.querySelectorAll('input,textarea')].map(i=>{const f=i.closest('.file-field'); return {lab:(f?f.innerText:'').split('\n')[0].slice(0,26), type:i.type};}),
  groups: [...document.querySelectorAll('.file-group-label')].map(g=>g.innerText.trim())
}));
console.log(JSON.stringify(all,null,1).slice(0,2000));
await p.screenshot({path:'/downloads/rezq/Y4-form-top.png', fullPage:false});
await b.close();
