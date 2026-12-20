import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--allow-file-access-from-files','--font-render-hinting=none']});
const files=[['logo-1-marsa.html','/downloads/rezq/logo-1-marsa.png'],['logo-2-canal.html','/downloads/rezq/logo-2-canal.png'],['logo-3-rezq.html','/downloads/rezq/logo-3-rezq.png']];
for (const [f,out] of files){
  const p = await b.newPage();
  await p.setViewport({width:1000,height:1000,deviceScaleFactor:2});
  await p.goto('file:///tmp/logo/'+f,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,600));
  await p.screenshot({path:out});
  console.log('shot',out);
  await p.close();
}
await b.close();
