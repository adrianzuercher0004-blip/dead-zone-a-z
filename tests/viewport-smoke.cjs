const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1366,768],[1920,1080]]) {
        const page = await browser.newPage({viewport:{width,height},hasTouch:width<900});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.goto(pathToFileURL(path.resolve('index.html')).href);
        await page.locator('#welcome .modal').waitFor({state:'visible'});
        assert.match(await page.title(),/1\.30\.0/);
        for (const button of await page.locator('#welcome .modal button:visible').all()) {
          await button.scrollIntoViewIfNeeded();
          const r=await button.boundingBox();
          assert(r && r.x>=-1 && r.x+r.width<=width+1 && r.y>=-1 && r.y+r.height<=height+1, 'Unreachable menu button '+width+'x'+height);
        }
        assert.deepEqual(errors,[]);
        await page.close();
      }
    } finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
