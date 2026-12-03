async page => {
  const verify = (condition, message) => { if (!condition) throw new Error(message); };
  await page.addInitScript(() => {
    window.__audioContexts = []; window.__tones = 0;
    const Original = window.AudioContext;
    if (Original) window.AudioContext = class extends Original {
      constructor(...args) { super(...args); window.__audioContexts.push(this); }
      createOscillator() { window.__tones++; return super.createOscillator(); }
    };
  });
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:4173');
  await page.waitForFunction(() => document.querySelector('.world-page').dataset.world === 'true', {timeout:20000});
  await page.locator('.world-preloader').waitFor({state:'hidden'});
  verify(await page.evaluate(() => window.__audioContexts.length === 0), 'Audio started without opt-in');
  const canvas = await page.locator('canvas').elementHandle();
  const budgets=[];
  for(let index=0;index<5;index++) {
    await page.locator('.station-nav a').nth(index).click();
    await page.waitForFunction(i => document.querySelector('canvas').dataset.station === ['top','ssam-builder','menu','branches','reservation'][i], index);
    await page.waitForTimeout(150);
    budgets.push(await page.locator('canvas').evaluate(el=>({station:el.dataset.station,calls:Number(el.dataset.drawCalls),triangles:Number(el.dataset.triangles)})));
  }
  await page.locator('.station-nav a').nth(3).click();
  await page.getByRole('button',{name:'Select Makati',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.branch==='Makati');
  verify(new URL(page.url()).hash==='#branches','Selecting branch navigated away');
  await page.getByRole('button',{name:'Sound off',exact:true}).click();
  await page.waitForFunction(()=>window.__audioContexts[0]?.state==='running');
  await page.locator('.station-nav a').nth(4).click();
  await page.getByLabel('Your name',{exact:true}).fill('Test Crew');
  verify(await page.locator('select[name=branch]').inputValue()==='Makati','Branch did not sync to form');
  await page.getByLabel('Date',{exact:true}).fill(new Date(Date.now()+86400000).toISOString().slice(0,10));
  await page.getByLabel('Time',{exact:true}).fill('18:30');
  await page.getByLabel('How many at the table?',{exact:true}).fill('21');
  await page.getByRole('button',{name:'Check my table details'}).click();
  verify(await page.locator('canvas').getAttribute('data-booking-pulse')===null,'Invalid form triggered booking effect');
  await page.getByLabel('How many at the table?',{exact:true}).fill('4');
  const tones=await page.evaluate(()=>window.__tones);
  await page.getByRole('button',{name:'Check my table details'}).click();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.bookingPulse==='1');
  verify(await page.locator('.form-status').textContent()==='Your details look good. No booking has been sent.','Form response missing');
  verify(await page.evaluate(before=>window.__tones>=before+3,tones),'Bell did not synthesize');
  await page.getByRole('button',{name:'Sound on',exact:true}).click();
  await page.waitForFunction(()=>window.__audioContexts[0].state==='closed');
  await page.locator('.station-nav a').nth(2).click();
  await page.getByRole('button',{name:'Next dish',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.world-dish-detail h3').textContent==='Bulgogi');
  await page.getByRole('button',{name:'Previous dish',exact:true}).focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.world-dish-detail h3').textContent==='Samgyeopsal');
  await page.locator('.world-dish-detail .button').click();
  await page.locator('.station-nav a').nth(1).click();
  await page.getByRole('button',{name:'Kimchi',exact:true}).click();
  await page.getByRole('button',{name:'Wrap my ssam'}).click();
  await page.waitForFunction(()=>document.querySelector('.wrap-action').getAttribute('aria-pressed')==='true');
  await page.locator('.station-nav a').nth(0).click();
  await page.getByRole('button',{name:'Flip a slice'}).click();
  await page.waitForFunction(()=>document.querySelector('.grill-readout').textContent.includes('1 flip'));
  verify(await canvas.evaluate(el=>el===document.querySelector('canvas')),'Canvas remounted');
  await page.setViewportSize({width:390,height:844});
  for(let index=0;index<5;index++) {
    await page.locator('.station-nav a').nth(index).click();
    verify(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile page overflow');
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(200);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForTimeout(150);
  const paused=await page.locator('canvas').getAttribute('data-frames');
  await page.waitForTimeout(200);
  verify(paused===await page.locator('canvas').getAttribute('data-frames'),'Hidden tab kept rendering');
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(before=>document.querySelector('canvas').dataset.frames!==before,paused);
  const fallbackContext=await page.context().browser().newContext();
  for(const mode of ['save-data','webgl-failure']) {
    const fallback=await fallbackContext.newPage();
    await fallback.addInitScript(mode=>{
      if(mode==='save-data') Object.defineProperty(navigator,'connection',{value:{saveData:true},configurable:true});
      else {const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl') ? null : original.call(this,type,...args);};}
    },mode);
    await fallback.goto('http://127.0.0.1:4173');
    await fallback.locator('.world-preloader').waitFor({state:'hidden'});
    verify(await fallback.locator('canvas').count()===0,mode+' loaded canvas');
    verify(await fallback.locator('#menu .menu-card').count()===4,mode+' lost menu');
    verify(await fallback.locator('#reservation input').count()>0,mode+' lost form');
    await fallback.close();
  }
  await fallbackContext.close();
  verify(budgets.every(b=>b.calls<=80&&b.triangles<=120000),'Scene exceeds budget');
  return {budgets,branches:'passed',validatedFormAndBell:'passed',keyboardAndGrillAndWrap:'passed',mobile:'passed',persistentCanvas:'passed',visibilityPause:'passed',fallbacks:'passed'};
}
