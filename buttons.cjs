const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:{width:mobile?390:1120,height:820},hasTouch:mobile,isMobile:mobile,colorScheme:mobile?'dark':'light',reducedMotion:'no-preference'});
   await page.goto(pathToFileURL(__dirname+'/index.html').href);
   await page.waitForFunction(()=>!document.getAnimations().length);
   for(const id of ['retry','new','reset']){
    const button=page.locator('#'+id);
    const box=await button.boundingBox();
    assert(box.height>=44 && box.width>=44);
    if(mobile)await button.tap();
    else{
     await button.hover();
     await page.waitForTimeout(300);
     const transform=()=>button.evaluate(b=>getComputedStyle(b.firstElementChild).transform);
     const hover=await transform();
     assert.notEqual(hover,'none');
     await page.mouse.down();
     await button.evaluate(b=>Promise.allSettled(b.getAnimations({subtree:true}).map(a=>a.finished)));
     assert.notEqual(await transform(),hover);
     await page.mouse.up();
    }
    assert(await button.evaluate(b=>!!b.feedback));
    assert.deepEqual(await button.boundingBox(),box);
   }
   await page.locator('#new').press('Enter');
   await page.locator('#retry').press('Space');
   await page.locator('#reset').press('Enter');
   assert.equal(await page.locator('#count').textContent(),'1 delivery');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.click('#new');
   assert.equal(await page.locator('#new').evaluate(b=>getComputedStyle(b.firstElementChild).transform),'none');
   console.log(mobile?'touch passed':'mouse passed');
  }
 }finally{await browser.close()}
})()
