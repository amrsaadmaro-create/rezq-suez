import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4230,r));
const W=Number(process.argv[2]||360), H=Number(process.argv[3]||800), TAG=process.argv[4]||'m';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[];
p.on('console',m=>{const t=m.text(); if(/خطأ في الصفحة|Cannot read|is not a function/.test(t)&&!/deprecated/.test(t)) errs.push(t.slice(0,180));});
p.on('pageerror',e=>errs.push('PAGEERROR '+String(e).slice(0,180)));
const log=[];
const shot=async(name)=>{ await p.screenshot({path:`/downloads/rezq/Q-${TAG}-${name}.png`}); };
const note=(s)=>log.push(s);
await p.goto('http://localhost:4230/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,7000));
// ١) الرئيسية
await shot('01-home');
note('home: '+ (await p.evaluate(()=>document.body.innerText.slice(0,60).replace(/\n/g,' '))));
// ٢) تبويبات الفلتر على الرئيسية (المنطقة + المجال)
const chips = await p.evaluate(()=>[...document.querySelectorAll('.chip-strip button, .hchip')].map(b=>b.innerText.trim()).slice(0,12));
note('chips: '+chips.length+' — '+chips.slice(0,6).join(' / '));
for (const label of ['السخنة','عتاقة','ضيافة ومطاعم']) {
  const ok = await p.evaluate((l)=>{ const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim().startsWith(l)); if(!b) return false; b.click(); return true; }, label);
  await new Promise(r=>setTimeout(r,500));
  const count = await p.evaluate(()=>document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)?.[1]||'?');
  note(`filter ${label}: clicked=${ok} count=${count}`);
}
await shot('02-home-filtered');
// ٣) الوظايف
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1000));
await shot('03-jobs');
const cards = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
note('jobs cards: '+cards);
// بحث
const searched = await p.evaluate(()=>{ const inp=[...document.querySelectorAll('input')].find(i=>/ابحث/.test(i.placeholder||'')); if(!inp) return 'NO_INPUT'; const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; set.call(inp,'محاسب'); inp.dispatchEvent(new Event('input',{bubbles:true})); return 'ok'; });
await new Promise(r=>setTimeout(r,900));
note('search محاسب: '+searched+' → '+ (await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length))+' نتائج');
await shot('04-jobs-search');
// صفر نتائج
await p.evaluate(()=>{ const inp=[...document.querySelectorAll('input')].find(i=>/ابحث/.test(i.placeholder||'')); if(inp){ const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; set.call(inp,'زززززز'); inp.dispatchEvent(new Event('input',{bubbles:true})); } });
await new Promise(r=>setTimeout(r,900));
note('zero results screen: '+ (await p.evaluate(()=>document.body.innerText.includes('مفيش')||document.body.innerText.includes('لا يوجد')||document.body.innerText.includes('صفر'))));
await shot('05-jobs-empty');
await p.evaluate(()=>{ const inp=[...document.querySelectorAll('input')].find(i=>/ابحث/.test(i.placeholder||'')); if(inp){ const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; set.call(inp,''); inp.dispatchEvent(new Event('input',{bubbles:true})); } });
await new Promise(r=>setTimeout(r,700));
// ٤) صفحة الوظيفة
await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,900));
await shot('06-jobpage');
const btns = await p.evaluate(()=>[...document.querySelectorAll('a,button')].map(e=>({t:(e.innerText||'').trim().slice(0,26), h:e.getAttribute('href')||''})).filter(x=>x.t));
note('jobpage buttons: '+btns.map(x=>x.t).join(' | ').slice(0,300));
// ٥) الشاشات من القائمة
for (const [name,label] of [['companies','الشركات'],['employer','أضف وظيفتك'],['register','بياناتي'],['follow','تقديماتي']]) {
  await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='القائمة'); if(n) n.click(); });
  await new Promise(r=>setTimeout(r,600));
  const ok = await p.evaluate((l)=>{ const b=[...document.querySelectorAll('button,a,div[role=button]')].find(x=>x.innerText.trim()===l); if(!b) return false; b.click(); return true; }, label);
  await new Promise(r=>setTimeout(r,900));
  note(`screen ${label}: opened=${ok} errs=${errs.length}`);
  await shot('07-'+name);
  errs=[];
}
console.log(log.join('\n'));
console.log('ERRORS', errs.join(' | ').slice(0,400));
await b.close(); srv.close(); process.exit(0);
