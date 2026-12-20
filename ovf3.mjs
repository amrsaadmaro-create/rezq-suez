import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
const chain = await p.evaluate(()=>{
  const el=[...document.querySelectorAll('body *')].find(e=>{const r=e.getBoundingClientRect(); return Math.round(r.width)===360 && Math.round(r.left)===18;});
  if(!el) return null;
  const out=[]; let node=el;
  for(let i=0;i<5 && node;i+=1){ const r=node.getBoundingClientRect(); out.push({tag:node.tagName, cls:(node.className||'').toString().slice(0,40), w:Math.round(r.width), l:Math.round(r.left), style:(node.getAttribute('style')||'').slice(0,60)}); node=node.parentElement; }
  return out;
});
console.log(JSON.stringify(chain,null,1));
await b.close();
