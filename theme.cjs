const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [1120,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?812:700},colorScheme:'light',reducedMotion:'no-preference',hasTouch:width===390});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(__dirname+'/index.html').href);
  await page.evaluate(()=>document.fonts.ready);
  const button=page.locator('#theme');
  for(const dark of [true,false]){
   if(dark) await (width===390?button.tap():button.click());
   else await button.press('Space');
   await page.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='reveal-theme'),null,{timeout:3000});
   const radius=await page.evaluate(()=>{
    const a=document.getAnimations().find(a=>a.animationName==='reveal-theme');
    a.pause();a.currentTime=220;
    return getComputedStyle(document.documentElement,'::view-transition-new(root)').clipPath;
   });
   assert.match(radius,/circle\([1-9]/);
   if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/reveal-'+width+'-'+dark+'.png'});
   await page.evaluate(()=>document.getAnimations().find(a=>a.animationName==='reveal-theme').play());
   await page.waitForFunction(()=>!reveal);
   assert.equal(await button.getAttribute('aria-pressed'),String(dark));
  }
  await page.evaluate(()=>{for(let i=0;i<5;i++)document.querySelector('#theme').click()});
  await page.waitForFunction(()=>!reveal);
  assert.equal(await button.getAttribute('aria-pressed'),'true');
  await page.emulateMedia({reducedMotion:'reduce'});
  await button.click();
  assert(await page.evaluate(()=>!reveal && document.documentElement.dataset.theme==='light'));
  assert.deepEqual(errors,[]);
  console.log(width,'reveal passed');
 }
 }finally{await browser.close()}
})()
