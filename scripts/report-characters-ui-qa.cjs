// Fresh browser contexts and fictional sample records only; no personal journals.
const { chromium } = require(process.env.TRIFELLE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve('artifacts/qa/pdf-characters/browser');
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const results = [];
  try {
    for (const [width, mode] of [
      [320, 'light'],
      [390, 'dark'],
      [1280, 'light'],
    ]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: mode,
        reducedMotion: 'reduce',
        timezoneId: 'America/New_York',
        acceptDownloads: true,
      });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date('2026-12-06T12:00:00-05:00'));
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const button = (name) => page.getByRole('button', { name, exact: true });
      const click = async (name) => {
        await button(name).click();
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        );
      };
      const inspect = async (name) => {
        const overflow = await page
          .locator('[role="alert"]')
          .evaluateAll((elements) =>
            elements
              .filter(
                (e) =>
                  e.scrollWidth > e.clientWidth + 1 ||
                  e.getBoundingClientRect().right > innerWidth + 1,
              )
              .map((e) => e.textContent),
          );
        assert.deepEqual(overflow, []);
        await page.screenshot({ path: path.join(output, `${name}-${width}.png`) });
        results.push({ width, mode, check: name, pass: true });
      };
      await page.goto(process.env.TRIFELLE_QA_URL || 'http://127.0.0.1:4183/');
      await click('Explore with sample data');
      await page.getByRole('button', { name: /December 6, 2026, today/ }).click();
      await page.getByRole('button', { name: /^Notes/ }).click();
      await page
        .getByRole('textbox', { name: 'Daily note', exact: true })
        .fill('Fictional note: 🦄');
      await click('Close daily journal');
      await page.getByRole('tab', { name: 'Your data', exact: true }).click();
      await click('Create doctor summary');
      await page
        .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
        .check();
      await click('Preview doctor summary');
      const warning = page.getByRole('alert');
      await warning.waitFor();
      assert.match(await warning.innerText(), /U\+1F984/);
      assert.match(await warning.innerText(), /Journal notes, record/);
      assert.equal(await button('Export readable PDF').isDisabled(), true);
      await warning.scrollIntoViewIfNeeded();
      await inspect('unsupported-text');
      if (width === 320) {
        await warning.evaluate((e) => {
          e.style.fontSize = '26px';
          e.style.lineHeight = '36px';
        });
        await inspect('unsupported-large-text');
      }
      await click('Change report choices');
      await page
        .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
        .uncheck();
      await click('Preview doctor summary');
      assert.equal(await page.getByRole('alert').count(), 0);
      const excludedDownload = page.waitForEvent('download');
      await click('Export readable PDF');
      await (await excludedDownload).saveAs(path.join(output, `excluded-${width}.pdf`));
      results.push({ width, mode, check: 'excluded-notes-export', pass: true });
      await click('Back to Your data');
      // The first navigation tab is the approved Calendar & journal home.
      await page.getByRole('tab').first().click();
      await page.getByRole('button', { name: /December 6, 2026, today/ }).click();
      await page.getByRole('button', { name: /^Notes/ }).click();
      await page
        .getByRole('textbox', { name: 'Daily note', exact: true })
        .fill('Fictional café / 中文 / 日本語 / 한국어 / ⚠ ♡ ☀ ✓');
      await click('Close daily journal');
      await page.getByRole('tab', { name: 'Your data', exact: true }).click();
      await click('Create doctor summary');
      await page
        .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
        .check();
      await click('Preview doctor summary');
      assert.equal(await page.getByRole('alert').count(), 0);
      await button('Export readable PDF').scrollIntoViewIfNeeded();
      await inspect('supported-text');
      const download = page.waitForEvent('download');
      await click('Export readable PDF');
      await (await download).saveAs(path.join(output, `multilingual-${width}.pdf`));
      results.push({ width, mode, check: 'multilingual-export', pass: true });
      assert.deepEqual(errors, []);
      await context.close();
    }
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
