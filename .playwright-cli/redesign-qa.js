async page => {
  const results = [];
  const check = (condition, label) => { if (!condition) throw new Error(label); results.push(label); };
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('.hero-visual[data-ready="true"]');
  for (const [width, height] of [[1440,900],[1024,768],[768,1024],[390,844],[375,812],[320,740],[812,375]]) {
    await page.setViewportSize({width,height});
    const dimensions = await page.evaluate(() => ({viewport: innerWidth, content: document.documentElement.scrollWidth}));
    check(dimensions.content === dimensions.viewport, 'No horizontal overflow at ' + width + 'x' + height);
  }
  await page.setViewportSize({width:375,height:812});
  await page.evaluate(() => scrollTo(0,0));
  await page.getByRole('button',{name:'Menu +',exact:true}).click();
  check(await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'true', 'Mobile menu opens');
  await page.getByRole('link',{name:'The menu',exact:true}).click();
  check(await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'false', 'Mobile menu closes after navigation');
  await page.getByRole('button',{name:'Sides',exact:true}).click();
  await page.waitForFunction(() => document.querySelectorAll('.menu-card').length === 2);
  check(await page.locator('.menu-card').count() === 2, 'Menu filtering returns two sides');
  await page.getByRole('button',{name:'All',exact:true}).click();
  await page.waitForFunction(() => document.querySelectorAll('.menu-card').length === 4);
  check(await page.locator('.menu-card').count() === 4, 'All menu items restored');
  await page.locator('.ssam-bowl').first().click();
  check(await page.locator('.ssam-bowl').first().getAttribute('aria-pressed') === 'true', 'Ingredient selection works');
  check((await page.locator('.ssam-summary p').textContent()).includes('Kimchi'), 'Selected ingredient announced in summary');
  await page.locator('.ssam-summary button').click();
  check(await page.locator('.ssam-summary button').isDisabled(), 'Ingredient reset restores empty state');
  await page.getByLabel('Your name',{exact:true}).fill('   ');
  check(await page.locator('[name="name"]').evaluate(el => !el.checkValidity()), 'Whitespace-only name rejected');
  await page.getByLabel('Your name',{exact:true}).fill('Design QA');
  await page.getByLabel('Your neighbourhood').selectOption('Makati');
  await page.getByLabel('Date',{exact:true}).fill('2027-01-15');
  await page.getByLabel('Time',{exact:true}).fill('18:00');
  await page.getByLabel('How many at the table?').fill('4');
  await page.getByRole('button',{name:'Check my table details'}).click();
  check((await page.locator('.form-status').textContent()).includes('No booking has been sent'), 'Valid form shows honest confirmation');
  await page.getByLabel('How many at the table?').fill('5');
  await page.waitForFunction(() => !document.querySelector('.form-status').textContent);
  check(!(await page.locator('.form-status').textContent()), 'Editing clears previous confirmation');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('.hero-visual[data-ready="true"]');
  check(await page.getByRole('button',{name:'Fire it up'}).count() === 0, 'Reduced motion hides grill animation control');
  check(await page.locator('h1').evaluate(el => getComputedStyle(el).animationName) === 'none', 'Reduced motion disables hero entrance');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const fallback = await page.context().newPage();
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return String(type).startsWith('webgl') ? null : original.call(this,type,...args);
    };
  });
  await fallback.goto('http://127.0.0.1:5173/');
  await fallback.waitForLoadState('networkidle');
  check(await fallback.locator('canvas').count() === 0, 'No WebGL uses static food fallback');
  check(await fallback.locator('.hero-fallback').evaluate(el => el.complete && el.naturalWidth > 0 && getComputedStyle(el).opacity === '1'), 'Static fallback image loads');
  await fallback.close();
  await page.setViewportSize({width:1440,height:900});
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('.hero-visual[data-ready="true"]');
  await page.screenshot({path:'C:/Users/12DOM03/ssamjjang/.playwright-cli/final-hero.png'});
  await page.screenshot({path:'C:/Users/12DOM03/ssamjjang/.playwright-cli/final-full-page.png',fullPage:true});
  console.log(JSON.stringify({passed:results.length,results},null,2));
}