const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:600}:{width:1120,height:740},hasTouch:mobile,isMobile:mobile,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(__dirname+'/index.html').href);
  await page.evaluate(()=>document.fonts.ready);
  const box=await page.locator('#logo').boundingBox();
  const layers=()=>page.locator('#logo > *').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('transform')));
  const original=await layers();
  const session=await page.context().newCDPSession(page);
  const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const move=(x,y)=>mobile?touch('touchMove',x,y):page.mouse.move(x,y);
  const x=box.x+box.width*.08,y=box.y+box.height*.25;
  if(mobile)await touch('touchStart',x,y);
  else await move(x,y);
  await page.waitForTimeout(430);
  const first=await layers();
  assert.equal(new Set(first.map(t=>t.split(')')[0])).size,38);
  await move(box.x+box.width*.94,y);
  await page.waitForTimeout(500);
  assert.notDeepEqual(await layers(),first);
  if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/depth-'+mobile+'.png'});
  if(mobile)await touch('touchEnd');else await move(800,420);
  await page.waitForTimeout(1650);
  assert.deepEqual(await layers(),original);
  await page.emulateMedia({reducedMotion:'reduce'});
  if(mobile)await page.touchscreen.tap(x,y);else await move(x,y);
  await page.waitForTimeout(160);
  assert.deepEqual(await layers(),original);
  if(mobile){
   await page.emulateMedia({reducedMotion:'no-preference'});
   await touch('touchStart',x,box.y+box.height*.92);
   for(let i=0;i<8;i++)await touch('touchMove',x,box.y+box.height*.92-i*12);
   await touch('touchEnd');
   await page.waitForTimeout(300);
   assert(await page.evaluate(()=>scrollY>0));
  }
  assert.deepEqual(errors,[]);
  console.log(mobile?'touch passed':'mouse passed');
 }
 }finally{await browser.close()}
})()
