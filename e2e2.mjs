import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:900, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const clickText = async (text) => p.evaluate((t)=>{ const el=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()===t && n.offsetParent); if(el){el.click(); return true;} return false; }, text);
const setField = async (labelPart, value) => p.evaluate(({labelPart,value})=>{
  const field=[...document.querySelectorAll('.sj-field, .file-field')].find(f=>f.textContent.includes(labelPart));
  if(!field) return false;
  const input=field.querySelector('input, textarea');
  if(!input) return false;
  const proto = input.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const s=Object.getOwnPropertyDescriptor(proto,'value').set; s.call(input,value);
  input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}, {labelPart, value});
console.log('name', await setField('الاسم الرباعي','اختبار نهائي رزق سوايسة'));
console.log('phone', await setField('رقم الموبايل','01000007777'));
console.log('age', await setField('السن','33'));
for (const t of ['بكالوريوس','أديت الخدمة','ذكر','عندي خبرة']) { await clickText(t); await new Promise(r=>setTimeout(r,120)); }
await clickText('السويس');
await new Promise(r=>setTimeout(r,200));
console.log('roles', await setField('الخبرة العملية','فني كهرباء في شركة النيل من 2019 لـ 2023'));
await clickText('محاسبة ومالية');
await new Promise(r=>setTimeout(r,200));
// add a skill
await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.sj-cards')][0];
  const input=cards.querySelector('.sj-skill-input');
  const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(input,'انجليزي'); input.dispatchEvent(new Event('input',{bubbles:true}));
  [...cards.querySelectorAll('button')].find(b=>b.textContent.trim()==='أضف').click();
});
await new Promise(r=>setTimeout(r,300));
const clicked = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='سجّل بياناتي'); if(b){b.click(); return true;} return false; });
console.log('submit clicked', clicked);
await new Promise(r=>setTimeout(r,12000));
const state = await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' / ').slice(0,260));
console.log('STATE:', state);
await b.close();
