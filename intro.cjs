const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [1120,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?812:700},colorScheme:width===390?'dark':'light',reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(__dirname+'/index.html').href);
  const delays=await page.evaluate(()=>{
    for(const a of document.getAnimations()){a.pause();a.currentTime=550}
    return document.querySelector('#logo').getAnimations({subtree:true}).map(a=>a.effect.getTiming().delay)
  });
  assert.equal(new Set(delays).size,38);
  const opacity=()=>page.evaluate(()=>['h1','.actions'].map(s=>+getComputedStyle(document.querySelector(s)).opacity));
  const [name,controls]=await opacity();
  assert(name>.8 && controls===0);
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/intro-'+width+'.png'});
  await page.evaluate(()=>document.getAnimations().forEach(a=>a.play()));
  await page.waitForFunction(()=>!document.getAnimations().length,null,{timeout:3000});
  assert.deepEqual(await opacity(),[1,1]);
  await page.reload();
  await page.keyboard.press('Tab');
  assert.deepEqual(await opacity(),[1,1]);
  await page.reload();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!document.getAnimations().length);
  await page.reload();
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  assert.deepEqual(errors,[]);
  console.log(width,'intro passed');
 }
 }finally{await browser.close()}
})()
