import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--allow-file-access-from-files']});
const p = await b.newPage();
await p.setViewport({ width: 900, height: 1200, deviceScaleFactor: 2 });
await p.goto('file:///tmp/identity/identity2.html', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.screenshot({ path:'/downloads/rezq/identity-sheet-v2.png', fullPage:true });
console.log('sheet ok');
await b.close();
