import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,150)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const m=[...document.querySelectorAll('button.bn')].find(x=>/القائمة/.test(x.innerText)); m.click(); });
await new Promise(r=>setTimeout(r,1100));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('.menu-sheet button, .menu-sheet a')].find(x=>/للشركات/.test(x.innerText)); el.click(); });
await new Promise(r=>setTimeout(r,1300));
const labels = await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('input,textarea,select').forEach((el,idx)=>{
    let node=el, label='';
    for(let i=0;i<4 && node;i++){ node=node.parentElement; if(node){ const l=node.querySelector('label'); if(l){ label=l.innerText.trim(); break; } } }
    if(!label){ const prev=el.previousElementSibling; if(prev) label=prev.innerText||prev.textContent||''; }
    out.push({idx, label: label.slice(0,40), type: el.type, tag: el.tagName});
  });
  return out;
});
console.log('LABELS', JSON.stringify(labels));
await b.close(); process.exit(0);
