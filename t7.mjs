import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
p.on('console', m=>{ if(m.type()==='error'||m.type()==='warning') console.log('CONSOLE', m.text().slice(0,160)); });
p.on('pageerror', e=>console.log('PAGEERROR', String(e).slice(0,160)));
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
console.log('FETCH', JSON.stringify(await p.evaluate(async ()=>{
  try { const r = await fetch('jobs.json', {cache:'no-cache'}); const d = await r.json(); return {ok:r.ok, jobs:(d.jobs||[]).length}; }
  catch(e){ return {err:String(e).slice(0,80)}; }
})));
console.log('TOTAL', await p.evaluate(()=>(document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1]));
await b.close();
