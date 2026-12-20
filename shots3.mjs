import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:900, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
// seed a filled profile so the CV looks real
await p.evaluate(()=>{
  const prof={name:'عمرو محمود سعد محمود',phone:'01002870574',email:'amro_saad82@yahoo.com',age:'44',specialty:'محاسبة ومالية',area:'السويس',qualification:'بكالوريوس',military:'أديت الخدمة',gender:'ذكر',experience:'عندي خبرة',years:'24',roles:'مدير إداري في شركة النيل من 2019 لـ 2024',skills:'',skillList:[{name:'انجليزي',level:'متقدم'},{name:'إكسل',level:'ممتاز'}],computers:[{name:'أوفيس',level:'متقدم'}],licenses:['خاصة'],salary:'12,000 - 20,000',expFrom:'2019',expTo:'2024',languages:'عربي',courses:''};
  localStorage.setItem('rezq.profile.v2', JSON.stringify(prof));
  localStorage.setItem('rezq.code.v1', JSON.stringify('AHHQTN45'));
});
await p.reload({ waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='سيرتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
await p.screenshot({ path:'/downloads/rezq/41-cv-card.png' });
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>window.scrollTo(0, 1500));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/42-data-skills.png' });
await b.close();
