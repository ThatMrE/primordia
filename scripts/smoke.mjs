import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
const root = resolve('static-dist');
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server = createServer(async(req,res)=>{
 try {
  const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file = resolve(root, '.' + (name==='/'?'/index.html':name));
  if(!file.startsWith(root+'/')) throw Error('invalid path');
  if(!extname(file)) file += '.html';
  if(!(await stat(file)).isFile()) throw Error('missing');
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
 }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=process.env.SMOKE_URL||`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch();
try {
 const page=await browser.newPage(); const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // Third-party embeds (the Donorbox form) stay out of the check: their scripts are not ours.
 await page.route(/^https:\/\/([a-z0-9-]+\.)?donorbox\.org\//, route=>route.abort());
 for(const width of [320,375,390,430,640,768,899,900,1024,1440]){
  await page.setViewportSize({width,height:1000});
  assert.equal((await page.goto(base,{waitUntil:'load'})).status(),200);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})));});
  const result=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,missing:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),cta:[...document.querySelectorAll('.hero-cta')].map(e=>e.getBoundingClientRect().height),overlap:document.querySelector('.hero-title').getBoundingClientRect().bottom>document.querySelector('.hero-ctas').getBoundingClientRect().top}));
  assert(result.scroll<=width,JSON.stringify(result));assert.equal(result.missing.length,0,JSON.stringify(result));assert(result.cta.every(h=>h>=(width<900?36:44)),JSON.stringify(result));assert(!result.overlap,JSON.stringify(result));
  console.log(JSON.stringify(result));
 }
 for(const route of ['/apply','/fund-experiments','/about','/grantees','/cohort-1','/thanks']){
  assert.equal((await page.goto(base+route)).status(),200,route);assert((await page.locator('body').innerText()).length>100,route);
 }
 for(const width of [375,768,1440]) {
  await page.setViewportSize({width,height:1000});
  for(const route of ['/apply','/fund-experiments','/grantees']) {
   await page.goto(base+route);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow');
  }
 }
 await page.goto(base+'/apply');
 for (const width of [319, 412, 1440]) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Opening notice overflow');
 }
 const form = page.locator('form[name="grant-application"]');
 assert.equal(await form.count(), 1);
 assert.equal(await form.getAttribute('method'), 'POST');
 assert.equal(await form.getAttribute('action'), '/thanks');
 assert.equal(await form.locator('input[name="form-name"]').inputValue(), 'grant-application');
 assert.equal(await form.locator('.field input, .field textarea').count(), 12);
 await page.getByRole('button', {name:'Submit application'}).click();
 assert(await page.locator('.error-summary').isVisible(), 'Empty form shows validation and stays on page');
 assert.equal(await page.locator('[aria-invalid="true"]').count(), 11);
 assert.equal(await page.getByRole('link',{name:/Explore Cohort 1 projects/}).getAttribute('href'),'/#community-labs');
 for (const field of await form.locator('.field input, .field textarea').all()) {
  await field.fill((await field.getAttribute('type')) === 'email' ? 'synthetic@example.com' : 'Synthetic application QA');
 }
 let payload;
 await page.route('**/thanks', async route => {
  if (route.request().method() !== 'POST') return route.continue();
  payload = new URLSearchParams(route.request().postData());
  await route.fulfill({status:303,headers:{location:'/thanks'}});
 });
 await page.getByRole('button',{name:'Submit application'}).click();
 await page.waitForURL('**/thanks');
 assert.equal(payload.get('form-name'),'grant-application');
 assert.equal(payload.get('email'),'synthetic@example.com');
 assert.equal(payload.get('bot-field'),'');
 for (const key of ['project-summary','experimental-plan','success-criteria','prior-work','timeline-milestones','budget-total','lab-access','budget-breakdown','community-impact','applicant-bio']) assert.equal(payload.get(key),'Synthetic application QA');
 await page.unroute('**/thanks');
 console.log('Application validation, all POST fields and success redirect passed with intercepted submission; no hosted submission made.');
 for (const width of [375, 1440]) {
  await page.setViewportSize({width,height:1000});
  await page.goto(base+'/review');
  await page.locator('.card').first().waitFor();
  assert.equal(await page.locator('.card-stack .card').count(), 3, 'review deck shows a stack of three cards');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'review deck overflow');
  const small = await page.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&e.offsetParent!==null&&parseFloat(getComputedStyle(e).fontSize)<14).map(e=>e.tagName+':'+e.textContent.trim().slice(0,30)));
  assert.deepEqual(small, [], 'review deck text stays at or above 14px');
  await page.keyboard.press('ArrowRight');
  await page.locator('#progress').filter({hasText:'1 of 10 reviewed'}).waitFor();
  await page.getByRole('tab',{name:/Approved/}).click();
  assert.equal(await page.locator('.pile-item').count(), 1, 'approve by keyboard lands in the approved pile');
  await page.evaluate(()=>localStorage.clear());
 }
 console.log('Review deck renders, swipes by keyboard and keeps text readable.');
 const tooSmall = () => page.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&e.offsetParent!==null&&parseFloat(getComputedStyle(e).fontSize)<14).map(e=>e.tagName+':'+e.textContent.trim().slice(0,30)));
 for (const width of [375, 768, 1440]) {
  await page.setViewportSize({width,height:1000});
  for (const route of ['/projects','/projects/open-synth','/donate','/review/community']) {
   assert.equal((await page.goto(base+route)).status(),200,route);
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow at '+width);
   assert.deepEqual(await tooSmall(),[],route+' text under 14px at '+width);
  }
 }
 await page.goto(base+'/projects');
 assert.equal(await page.locator('.grant-card').count(),7,'seven Cohort 01 projects listed');
 await page.locator('.grant-card a').first().click();
 await page.waitForURL(/\/projects\/[a-z0-9-]+/);
 assert.match(await page.getByRole('heading',{level:1}).innerText(),/\w/);
 await page.goto(base+'/review/community');
 await page.fill('#c-key','demo');
 await page.click('#c-gate-form button');
 await page.locator('#c-criteria .criterion').first().waitFor();
 assert.equal(await page.locator('#c-criteria .criterion').count(),7,'seven criteria');
 for (const k of ['clarity','feasibility','lab_access','capability','openness','budget_fit','impact']) await page.click(`label[for="c-${k}-4"]`);
 await page.fill('#c-strongest','Clear assay.'); await page.fill('#c-risk','Small sample.');
 await page.click('#c-submit');
 await page.locator('#c-progress').filter({hasText:'1 of 4 reviews sent'}).waitFor();
 await page.evaluate(()=>sessionStorage.clear());
 console.log('Projects, grant pages, donate and community review render at three widths with readable text.');
 assert.deepEqual(errors,[]);
 console.log('Routes and browser runtime passed. No production form was submitted.');
}finally{await browser.close();server.close();}
