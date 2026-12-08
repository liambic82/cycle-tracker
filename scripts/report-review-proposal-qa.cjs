// Checks a standalone fictional design prototype. No app or native validation is implied.
const { chromium } = require(process.env.TRIFELLE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const screenshots = path.resolve('docs/design/report-review-2026-12-08');
const output = path.resolve('artifacts/qa/report-review-proposal');
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const results = [];
  try {
    for (const [width, height, theme, large] of [
      [320, 900, 'light', true],
      [390, 900, 'light', false],
      [390, 900, 'dark', false],
      [1365, 950, 'light', false],
    ]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => {
        assert.equal(new URL(r.url()).hostname, '127.0.0.1');
        assert.equal(r.method(), 'GET');
      });
      const go = (state = 'ready') =>
        page.goto(
          `http://127.0.0.1:4184/?capture=1&state=${state}&theme=${theme}${large ? '&large=1' : ''}`,
        );
      const inspect = async (check) => {
        const bounds = await page.evaluate(() => {
          const app = document.querySelector('#app').getBoundingClientRect();
          const footer = document.querySelector('.export-bar').getBoundingClientRect();
          const tabs = document.querySelector('.app-tabs').getBoundingClientRect();
          const exportButton = document.querySelector('#export').getBoundingClientRect();
          const visible = [
            ...document.querySelectorAll('#app button, #app summary, .record p, .warning, .scope'),
          ].filter((e) => e.getBoundingClientRect().width);
          return {
            horizontal: visible
              .filter(
                (e) =>
                  e.getBoundingClientRect().left < -1 ||
                  e.getBoundingClientRect().right > innerWidth + 1,
              )
              .map((e) => e.textContent),
            outerScroll: document.documentElement.scrollHeight > innerHeight + 1,
            footerWithin: footer.top >= app.top && footer.bottom <= tabs.top + 1,
            buttonWithin: exportButton.top >= footer.top && exportButton.bottom <= footer.bottom,
            smallButtons: visible
              .filter((e) => e.tagName === 'BUTTON' && e.getBoundingClientRect().height < 47)
              .map((e) => e.textContent),
          };
        });
        assert.deepEqual(bounds.horizontal, [], check);
        assert.equal(bounds.outerScroll, false, check);
        assert.equal(bounds.footerWithin, true, check);
        assert.equal(bounds.buttonWithin, true, check);
        assert.deepEqual(bounds.smallButtons, [], check);
        results.push({ width, theme, large, check, pass: true });
      };
      await go();
      await inspect('overview');
      if (width === 390 && theme === 'light')
        await page.screenshot({ path: path.join(screenshots, 'phone.png') });
      if (width > 820) await page.screenshot({ path: path.join(screenshots, 'desktop.png') });
      if (large) await page.screenshot({ path: path.join(screenshots, 'large-text.png') });
      const flow =
        width > 820 ? page.locator('[data-jump="1"]') : page.locator('[data-expand="1"]');
      await flow.click();
      assert.equal(await page.locator('#body-1 .record').count(), 20);
      assert.match(await page.locator('#body-1 .pdf-count').innerText(), /all 364 items/);
      await page.locator('#body-1 [data-page="next"]').click();
      assert.equal(
        await page.locator('#body-1 .record').first().getAttribute('data-record-index'),
        '20',
      );
      assert.equal(await page.locator('#body-1 .record').count(), 20);
      await inspect('paging-preserves-all-included-items');
      if (width === 390 && theme === 'light')
        await page.screenshot({ path: path.join(screenshots, 'phone-expanded.png') });
      if (width < 820) {
        await page.locator('#collapse').click();
        assert.equal(await page.locator('#count').innerText(), '10');
        assert.equal(await page.locator('#body-1').isVisible(), false);
      }
      await go('warning');
      assert.equal(await page.locator('#export').isDisabled(), true);
      await inspect('export-blocked-with-explanation');
      if (width === 390 && theme === 'dark')
        await page.screenshot({ path: path.join(screenshots, 'warning.png') });
      await page.getByRole('button', { name: 'View affected note', exact: true }).click();
      await page.locator('#affected-record').waitFor({ state: 'visible' });
      assert.match(await page.locator('#affected-record').innerText(), /U\+1F984/);
      assert.equal(
        await page.locator('#body-9 .record').first().getAttribute('data-record-index'),
        '20',
      );
      await inspect('jump-to-affected-record-on-second-page');
      if (width === 390 && theme === 'dark')
        await page.screenshot({ path: path.join(screenshots, 'warning-note.png') });
      await page.locator('#choices').click();
      await page.getByRole('checkbox', { name: /Notes and context/ }).uncheck();
      await page.getByRole('button', { name: 'Update preview', exact: true }).click();
      assert.equal(await page.locator('#export').isEnabled(), true);
      assert.equal(await page.locator('#warning').isVisible(), false);
      assert.equal(await page.locator('#count').innerText(), '9');
      assert.equal(await page.locator('#section-9').count(), 0);
      await inspect('report-choice-recovery');
      await go('empty');
      assert.match(await page.locator('#warning').innerText(), /No records/);
      assert.equal(await page.locator('#export').isEnabled(), true);
      await inspect('no-records-state');
      assert.deepEqual(errors, []);
      await page.close();
    }
    const keyboard = await browser.newPage({
      viewport: { width: 1200, height: 900 },
      reducedMotion: 'reduce',
    });
    await keyboard.goto('http://127.0.0.1:4184/?capture=1');
    await keyboard.locator('[data-jump="5"]').focus();
    await keyboard.keyboard.press('Enter');
    assert.equal(
      await keyboard.locator('#section-button-5').evaluate((e) => document.activeElement === e),
      true,
    );
    await keyboard.setViewportSize({ width: 390, height: 900 });
    assert.equal(await keyboard.locator('#body-5').isVisible(), true);
    results.push({ check: 'keyboard-jump-and-resize-retain-selection', pass: true });
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify({ checks: results.length, results }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
