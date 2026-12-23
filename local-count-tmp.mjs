import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] });
const p = await b.newPage(); await p.setViewport({width:360,height:800});
await p.goto('http://127.0.0.1:8099/', {waitUntil:'networkidle2', timeout:60000});
await new Promise(r=>setTimeout(r,3500));
const out = await p.evaluate(()=>({counts:(document.body.innerText.match(/[\d٠-٩,]+ وظيفة/g)||[]), top: document.body.innerText.slice(0,80)}));
console.log(JSON.stringify(out));
await b.close();
