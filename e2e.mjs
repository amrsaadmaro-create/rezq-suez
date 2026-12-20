import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setViewport({ width:390, height:844, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='ابدأ'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,500));
for (const label of ['بكالوريوس','أديت الخدمة','ذكر','عندي خبرة','السويس']) {
  await p.evaluate((t)=>{ const el=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()===t); if(el) el.click(); }, label);
  await new Promise(r=>setTimeout(r,80));
}
const values = { 'الاسم الرباعي':'اختبار نهائي للتاب الحقيقي علي', 'رقم الموبايل':'01000008888', 'السن':'33', 'التخصص':'كهرباء', 'سنين الخبرة':'6', 'الخبرة العملية':'فني كهرباء', 'المهارات':'كهرباء' };
for (const [label, value] of Object.entries(values)) {
  await p.evaluate(({label,value})=>{ const f=[...document.querySelectorAll('.sj-field')].find(n=>n.textContent.includes(label)); if(!f) return; const inp=f.querySelector('input'); if(!inp) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(inp,value); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); }, {label,value});
  await new Promise(r=>setTimeout(r,60));
}
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='سجّل بياناتي'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,8000));
const state = await p.evaluate(()=>({ text: document.body.innerText.slice(0,200), code: localStorage.getItem('rezq.code.v1') }));
console.log('STATUS:', state.text.replace(/\n+/g,' / '));
console.log('CODE:', state.code);
await b.close();
