async page => {
  const context=await page.context().browser().newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const tab=await context.newPage();
  const errors=[];tab.on('pageerror',error=>errors.push(error.message));
  await tab.goto('http://127.0.0.1:4173/#ssam-builder');
  await tab.waitForFunction(()=>document.querySelector('.world-page').dataset.world==='true');
  await tab.locator('.world-preloader').waitFor({state:'hidden'});
  await tab.getByRole('button',{name:'Kimchi',exact:true}).click();
  await tab.getByRole('button',{name:'Wrap my ssam'}).click();
  await tab.locator('.station-nav a').nth(3).click();
  await tab.getByRole('button',{name:'Select Makati',exact:true}).click();
  await tab.waitForFunction(()=>document.querySelector('canvas').dataset.branch==='Makati');
  await tab.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await tab.waitForFunction(()=>document.querySelector('.world-page').dataset.world==='false');
  if(await tab.locator('canvas').count()!==0) throw new Error('Lost canvas stayed mounted');
  if(await tab.locator('select[name=branch]').inputValue()!=='Makati') throw new Error('Context loss discarded branch');
  if(!(await tab.locator('.ssam-summary').textContent()).includes('Kimchi')) throw new Error('Context loss discarded ingredients');
  if(errors.length) throw new Error(errors.join('; '));
  await context.close();
  await page.goto('http://127.0.0.1:4173/#reservation');
  await page.waitForFunction(()=>document.querySelector('.world-page').dataset.world==='true');
  await page.locator('.world-preloader').waitFor({state:'hidden'});
  await page.waitForTimeout(600);
  return {contextLoss:'passed; state retained',productionPageErrors:errors.length,calls:await page.locator('canvas').getAttribute('data-draw-calls'),triangles:await page.locator('canvas').getAttribute('data-triangles')};
}
