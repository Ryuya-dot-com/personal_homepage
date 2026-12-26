// Optional local check. The published site has no Playwright dependency.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

async function check(page) {
  for (const name of ['index', 'talks', 'cv', 'projects', 'publications']) {
    await page.goto(pathToFileURL(resolve(__dirname, '..', name + '.html')).href);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('nav [aria-current]').getAttribute('href'), name + '.html');
    for (const width of [320, 600, 840, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (let i = 0; i < 2; i++) {
        await page.locator('#lang-toggle').click();
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' at ' + width);
      }
    }
    if (name === 'projects') {
      const targets = await page.locator('.project-heading :is(h2, summary)').evaluateAll(nodes => nodes.map(n => '#' + n.id));
      const links = page.locator('.project-toc a');
      assert.deepEqual(await links.evaluateAll(nodes => nodes.map(n => n.hash)), targets);
      for (const [i, target] of targets.entries()) {
        await links.nth(i).press('Enter');
        await page.waitForFunction(hash => location.hash === hash, target);
        if (target === '#in-development') await page.locator('.development-projects[open]').waitFor();
        const section = page.locator('.project-heading').filter({ has: page.locator(target) });
        await section.locator('a[href="#categories"]').press('Enter');
        await page.waitForFunction(() => document.activeElement.id === 'categories');
      }
      await links.last().press('Enter');
      await page.locator('.development-projects summary').click();
      await links.last().click();
      await page.locator('.development-projects[open]').waitFor();
      await page.reload();
      await page.waitForFunction(() => {
        const bounds = document.querySelector('.development-projects[open] summary')?.getBoundingClientRect();
        return bounds && bounds.top >= document.querySelector('.site-header').getBoundingClientRect().bottom && bounds.bottom <= innerHeight;
      });
    }
  }

  await page.locator('[data-filter="sentence-comprehension"]').click();
  const visible = page.locator('.pub-card:visible');
  assert.equal(await visible.count(), 1);
  assert.equal(await visible.getAttribute('id'), 'paper-world-knowledge');
  assert.equal(await page.locator('.year-group:visible .year-count').innerText(), '1件');
  await page.locator('#lang-toggle').click();
  assert.equal(await page.locator('.year-group:visible .year-count').innerText(), '1 paper');
  await page.locator('[href="#paper-ivl-formula"]').click();
  assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'), 'true');
  await page.reload();
  await page.waitForFunction(() => {
    const title = document.querySelector('#paper-ivl-formula h3').getBoundingClientRect();
    return title.top >= document.querySelector('.site-header').getBoundingClientRect().bottom && title.top < innerHeight;
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try { await check(await browser.newPage()); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
