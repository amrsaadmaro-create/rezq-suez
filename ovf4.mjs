import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1400, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const out = await p.evaluate(()=>{
  const res=[];
  document.querySelectorAll('.sj-form *').forEach(el=>{
    const r=el.getBoundingClientRect();
    if (r.right > 361) res.push({tag:el.tagName, cls:(el.className||'').toString().slice(0,26), right:Math.round(r.right), w:Math.round(r.width)});
  });
  return { docW: document.documentElement.scrollWidth, res: res.slice(0,8) };
});
console.log(JSON.stringify(out,null,1));
await b.close();
