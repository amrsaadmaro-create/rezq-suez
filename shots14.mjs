import fs from 'fs';
import puppeteer from 'puppeteer-core';
const testJob = {
  id: 'test-row-1', title: 'فني صيانة (صف تجريبي)', company: 'شركة اختبار — صف تجريبي',
  areas: ['السويس'], category: 'فني', salary: 'غير مذكور', salaryKnown: false,
  req: 'صف تجريبي للتأكد إن التحديث بيقرأ البيانات الجديدة، وهيتشال بعد الاختبار.',
  edu: 'غير محدد', apply: 'من التطبيق', posted: '2026-12-21', postedLabel: '21 ديسمبر 2026',
  sourceName: 'صف تجريبي', sourceUrl: 'https://example.com/test-row', cta: 'قدّم من التطبيق', status: 'open'
};
fs.writeFileSync('/tmp/rezq-suez/dist/approved-jobs.json', '[]');
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
p.on('pageerror', e=>console.log('PAGEERROR:', String(e).slice(0,150)));
await p.setViewport({ width:360, height:800, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
const wait = (ms=600)=>new Promise(r=>setTimeout(r,ms));
await p.goto('http://localhost:4207/', { waitUntil:'networkidle0' });
await wait(1000);
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await wait(800);
const state = ()=>p.evaluate(()=>({
  count: document.querySelector('.file-count b')?.textContent,
  label: document.querySelector('.file-refresh-when')?.textContent,
  chips: [...document.querySelectorAll('.hchip')].map(n=>n.textContent.trim()).slice(0,5),
  newest: [...document.querySelectorAll('.sj-list .sj-title')].slice(0,2).map(n=>n.textContent.trim()),
  bell: document.querySelector('.notif-dot')?.textContent || '0'
}));
console.log('BEFORE:', JSON.stringify(await state()));
await p.screenshot({ path:'/downloads/rezq/E1-before-refresh.png', clip:{x:0,y:0,width:360,height:330} });
// الصف التجريبي بينزل في الملف، وبعدها التحديث من الزرار
fs.writeFileSync('/tmp/rezq-suez/dist/approved-jobs.json', JSON.stringify([testJob]));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='تحديث'); if(b) b.click(); });
await wait(2200);
console.log('AFTER:', JSON.stringify(await state()));
await p.screenshot({ path:'/downloads/rezq/E2-after-refresh.png', clip:{x:0,y:0,width:360,height:330} });
await p.evaluate(()=>{ const x=document.querySelector('.notif-bell'); if(x) x.click(); });
await wait(700);
console.log('NOTIFS:', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.notif-row')].map(n=>n.textContent.trim().slice(0,90)))));
await p.screenshot({ path:'/downloads/rezq/E3-notif-new-job.png' });
await b.close();
fs.writeFileSync('/tmp/rezq-suez/dist/approved-jobs.json', '[]');
console.log('cleaned');
