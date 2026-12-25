import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage(); await p.setViewport({width:360,height:800});
await p.goto('http://127.0.0.1:8099/', {waitUntil:'networkidle2', timeout:60000});
await new Promise(r=>setTimeout(r,3500));
console.log(await p.evaluate(()=>{const t=document.body.innerText;const m=t.match(/[0-9]+ وظيفة/);return JSON.stringify({screen:m?m[0]:null, has15: t.includes('Customs Declaration'), build:(t.match(/v[0-9]{10,}/)||[])[0]});}));
await b.close();
