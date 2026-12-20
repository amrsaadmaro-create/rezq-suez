import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
const small = await p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(n=>n.offsetParent && n.getBoundingClientRect().height>0 && n.getBoundingClientRect().height<40).map(n=>({t:n.textContent.trim().slice(0,16), h:Math.round(n.getBoundingClientRect().height), c:n.className.toString().slice(0,24)})));
console.log(JSON.stringify(small.slice(0,10)));
await b.close();
