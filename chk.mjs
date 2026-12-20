import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true, deviceScaleFactor:2 });
await p.goto('http://localhost:4196/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,600));
const info = await p.evaluate(()=>{
  const el = document.querySelector('.bn.center .bn-icon');
  const cs = getComputedStyle(el);
  const link = [...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href);
  return { radius: cs.borderRadius, w: cs.width, link };
});
console.log(JSON.stringify(info));
await b.close();
