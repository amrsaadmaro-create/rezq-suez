import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: 'new', args: ['--no-sandbox','--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto('http://127.0.0.1:8099/', { waitUntil: 'domcontentloaded' });
await new Promise((r) => setTimeout(r, 1200));
await page.evaluate(() => { const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='ابدأ'); if(b) b.click(); });
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => { const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise((r) => setTimeout(r, 600));
for (const label of ['بكالوريوس','أديت الخدمة','ذكر','عندي خبرة','السويس']) {
  await page.evaluate((text)=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()===text); if(b) b.click(); }, label);
  await new Promise((r) => setTimeout(r, 120));
}
const values = { 'الاسم الرباعي':'تجربة تسجيل ثانية علي حسن','رقم الموبايل':'01000000002','السن':'31','التخصص':'كهرباء','سنين الخبرة':'4','الخبرة العملية':'فني كهرباء 2021-2025','المهارات':'كهرباء، صيانة' };
for (const [label, value] of Object.entries(values)) {
  await page.evaluate(({label,value})=>{ const f=[...document.querySelectorAll('.sj-field')].find(n=>n.textContent.includes(label)); if(!f) return; const i=f.querySelector('input'); if(!i) return; const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(i,value); i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); }, {label,value});
  await new Promise((r) => setTimeout(r, 80));
}
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='سجّل بياناتي'); if(b) b.click(); });
await new Promise((r) => setTimeout(r, 8000));
const txt = await page.evaluate(()=>document.body.innerText);
console.log(txt.slice(0, 400));
await browser.close();
