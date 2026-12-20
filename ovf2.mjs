import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
const info = await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('body *').forEach(el=>{
    const r=el.getBoundingClientRect();
    if (r.width>352) out.push({tag:el.tagName, cls:(el.className||'').toString().slice(0,30), w:Math.round(r.width), l:Math.round(r.left)});
  });
  return { docW: document.documentElement.scrollWidth, bodyW: document.body.getBoundingClientRect().width, wide: out.slice(0,8) };
});
console.log(JSON.stringify(info,null,1));
await b.close();
