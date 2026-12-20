import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1100, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await p.evaluate(()=>{ localStorage.setItem('rezq.code.v1', JSON.stringify('AHHQTN45')); });
await p.reload({ waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const codeField = await p.evaluate(()=>{ const f=document.querySelector('.sj-have-code input'); if(!f) return null; const btn=f.parentElement.querySelector('button[aria-label]'); return {type:f.type, hasEye: !!btn, label: btn?.getAttribute('aria-label')}; });
console.log('CODE FIELD:', JSON.stringify(codeField));
// toggle eye
await p.evaluate(()=>{ const f=document.querySelector('.sj-have-code input'); const btn=f?.parentElement.querySelector('button[aria-label]'); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,300));
const after = await p.evaluate(()=>{ const f=document.querySelector('.sj-have-code input'); return f ? f.type : null; });
console.log('AFTER EYE CLICK:', after);
await p.screenshot({ path:'/downloads/rezq/22-code-masked.png' });
// follow screen with a phone that has an application
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='متابعة'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{ const i=[...document.querySelectorAll('input')].find(n=>n.offsetParent); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(i,'01002870574'); i.dispatchEvent(new Event('input',{bubbles:true})); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.includes('شوف تقديماتي')); if(b) b.click(); });
await new Promise(r=>setTimeout(r,9000));
const res = await p.evaluate(()=>{ const m=document.body.innerText.replace(/\n+/g,' / '); const i=m.indexOf('النتيجة'); return i>=0 ? m.slice(i, i+420) : 'no-result-block'; });
console.log('FOLLOW:', res);
await p.screenshot({ path:'/downloads/rezq/21-follow-apps.png' });
await b.close();
