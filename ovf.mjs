import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1400, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const wide = await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('*').forEach(el=>{
    const r=el.getBoundingClientRect();
    if (r.width>0 && (r.right > 361 || r.left < -1) && el.children.length===0) {
      out.push({tag:el.tagName, cls:(el.className||'').toString().slice(0,26), t:(el.textContent||'').trim().slice(0,18), right: Math.round(r.right), left: Math.round(r.left)});
    }
  });
  return out.slice(0,10);
});
console.log(JSON.stringify(wide));
await b.close();
