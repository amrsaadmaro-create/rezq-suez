import puppeteer from 'puppeteer-core';
const prof = { name:'عمرو محمود سعد محمود', phone:'01002870574', email:'amro_saad82@yahoo.com', age:'44', specialty:'إداري', area:'السويس', qualification:'بكالوريوس', military:'أديت الخدمة', gender:'ذكر', experience:'عندي خبرة', years:'24', roles:'مدير إداري', skills:'إدارة، إكسل', languages:'عربي', courses:'' };
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:1000, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await p.evaluate((pr)=>{ localStorage.setItem('rezq.profile.v2', JSON.stringify(pr)); localStorage.setItem('rezq.code.v1', JSON.stringify('AHHQTN45')); }, prof);
await p.reload({ waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const c=[...document.querySelectorAll('button,a')].find(n=>/قدّم/.test(n.textContent)&&n.offsetParent); if(c)c.click(); });
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>{ const c=[...document.querySelectorAll('button')].find(n=>/قدّم من التطبيق/.test(n.textContent)); if(c)c.click(); });
await new Promise(r=>setTimeout(r,700));
for (let i=0;i<3;i++){
  await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(n=>/التالي|كمّل|ابعت/.test(n.textContent)&&n.offsetParent&&!n.disabled); if(el)el.click(); });
  await new Promise(r=>setTimeout(r,600));
}
const info = await p.evaluate(()=>({ copy:[...document.querySelectorAll('button,a')].filter(n=>n.offsetParent&&/انسخ/.test(n.textContent)).map(n=>n.textContent.trim()), body: document.body.innerText.replace(/\n+/g,' / ').slice(0,700) }));
console.log('COPY:', JSON.stringify(info.copy));
console.log('BODY:', info.body);
await p.screenshot({ path:'/downloads/rezq/12-single-copy-button.png' });
await b.close();
