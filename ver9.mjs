import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1000, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
// employer dropdown check
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='للشركات'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
const sel = await p.evaluate(()=>{ const s=document.querySelector('#emp-field'); return s ? {tag:s.tagName, options:s.options.length, first:s.options[0].text} : null; });
console.log('FIELD SELECT:', JSON.stringify(sel));
// بياناتي code masking
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
const codeField = await p.evaluate(()=>{ const f=[...document.querySelectorAll('.sj-have-code input')][0]; return f ? {type:f.type, value: f.value.slice(0,3)+'…'} : null; });
console.log('CODE FIELD:', JSON.stringify(codeField));
await p.screenshot({ path:'/downloads/rezq/22-code-masked.png' });
await b.close();
