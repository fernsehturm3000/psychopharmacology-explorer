const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const engine=require('playwright')[process.env.ENGINE||'chromium'];
(async()=>{
 const browser=await engine.launch({executablePath:process.env.BROWSER_PATH});
 try{
  for(const width of [320,768,1360]){
   const page=await browser.newPage({offline:true,viewport:{width,height:960},locale:'en-US'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(pathToFileURL(require.resolve('./index.html')).href);
   assert.equal(await page.locator('tbody tr').count(),17);
   for(const slider of await page.getByRole('slider').all())await slider.press('ArrowRight');
   for(let i=0;i<3;i++){
    await page.getByRole('radio').nth(i).press('Space');
    assert.equal(await page.locator('tr[aria-current=true]').count(),3);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(process.env.CAPTURE&&width===1360&&i<2)
      await page.screenshot({path:'docs/'+['response','dropout'][i]+'.png',fullPage:true});
    if(i===0)await page.locator('#theme').click();
   }
   await page.getByRole('slider').nth(1).press('End');
   await page.locator('#lang').click();
   assert.match(await page.locator('output').nth(1).innerText(),/375 mg.*1,77.*5,19/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log(width,'passed');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
