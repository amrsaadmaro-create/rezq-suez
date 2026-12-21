import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:360,height:800,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قدّم من التطبيق خطوة بخطوة/.test(x.innerText)); b.click(); });
await new Promise(r=>setTimeout(r,600));
const ins = await p.$$('.sj-form input');
await ins[0].click(); await p.keyboard.type('تجربة رقم غلط');
await ins[1].click(); await p.keyboard.type('0123');  // رقم ناقص
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي: السيرة الذاتية/.test(x.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي: ابعت التقديم/.test(x.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قدّمت خلاص/.test(x.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,900));
const res = await p.evaluate(()=>({ phoneWarn: document.body.innerText.includes('رقم الموبايل مطلوب')||document.body.innerText.includes('التقديم مش هيتسجل من غير رقم موبايل'), applied: document.body.innerText.includes('قدّمت على الوظيفة دي') }));
console.log('SCENARIO_C', JSON.stringify(res));
await p.screenshot({path:'/downloads/rezq/F1-bad-phone.png'});
// شاشات ٣٦٠
for (const [name,label] of [['register','بياناتي'],['follow','تقديماتي'],['employer','للشركات']]) {
  await p.evaluate(()=>{ const m=[...document.querySelectorAll('button.bn')].find(x=>/القائمة/.test(x.innerText)); if(m) m.click(); });
  await new Promise(r=>setTimeout(r,900));
  await p.evaluate((l)=>{ const el=[...document.querySelectorAll('.menu-sheet button, .menu-sheet a')].find(x=>x.innerText.trim()===l); if(el) el.click(); }, label);
  await new Promise(r=>setTimeout(r,1200));
  await p.screenshot({path:`/downloads/rezq/F2-360-${name}.png`});
}
console.log('ERRS', errs.join('|').slice(0,150));
await b.close(); process.exit(0);
