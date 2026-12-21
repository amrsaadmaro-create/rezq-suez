import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.setRequestInterception(true);
p.on('request', r => { if (r.url().includes('script.google')) r.abort(); else r.continue(); });
p.on('pageerror', e=>console.log('PAGEERROR', String(e).slice(0,140)));
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,6000));
console.log('PROBE', JSON.stringify(await p.evaluate(async ()=>{
  const out = {};
  try { const r = await fetch('jobs.json', {cache:'no-cache'}); out.status = r.status; const d = await r.json(); out.jobs = (d.jobs||[]).length; } catch(e){ out.err = String(e).slice(0,90); }
  out.total = (document.body.innerText.match(/(\d+)\s*وظيفة/)||[])[1];
  return out;
})));
await b.close();
