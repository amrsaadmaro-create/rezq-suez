import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const out = await p.evaluate(()=>{
  const res=[];
  document.querySelectorAll('body *').forEach(el=>{
    const r=el.getBoundingClientRect();
    if (r.width > 340) res.push({tag:el.tagName, cls:(el.className||'').toString().slice(0,30), w:Math.round(r.width), l:Math.round(r.left), r:Math.round(r.right)});
  });
  return { bodyW: document.body.scrollWidth, wide: res.slice(0,6) };
});
console.log(JSON.stringify(out,null,1));
await b.close();
