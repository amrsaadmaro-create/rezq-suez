import puppeteer from 'puppeteer-core';
const testJob = {
  id: 'test-row-1', title: 'فني صيانة (صف تجريبي)', company: 'شركة اختبار — صف تجريبي',
  areas: ['السويس'], category: 'فني', salary: 'غير مذكور', salaryKnown: false,
  req: 'صف تجريبي للتأكد إن التحديث بيقرأ البيانات الجديدة، وهيتشال بعد الاختبار.',
  edu: 'غير محدد', apply: 'من التطبيق', posted: '2026-12-21', postedLabel: '21 ديسمبر 2026',
  sourceName: 'صف تجريبي', sourceUrl: 'https://example.com/test-row', cta: 'قدّم من التطبيق', status: 'open'
};
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
p.on('console', m=>console.log('LOG:', m.text().slice(0,200)));
await p.setViewport({ width:360, height:800, isMobile:true });
await p.goto('http://localhost:4206/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.setRequestInterception(true);
p.on('request', (req) => {
  if (req.url().includes('approved-jobs.json')) {
    console.log('INTERCEPT', req.url());
    req.respond({ status:200, contentType:'application/json', body: JSON.stringify([testJob]) });
  } else req.continue();
});
const res = await p.evaluate(async () => {
  const url = new URL('approved-jobs.json', document.baseURI).toString();
  const r = await fetch(url, { cache: 'no-store' });
  const j = await r.json();
  return { url, status: r.status, len: Array.isArray(j) ? j.length : -1 };
});
console.log('FETCH:', JSON.stringify(res));
await b.close();
