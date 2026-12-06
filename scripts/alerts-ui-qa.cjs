// Production-browser checks with fictional sample data only. Phone delivery is tested separately.
const { chromium } = require(process.env.TRIFELLE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve('artifacts/qa/alerts-033');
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
      });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date('2026-12-06T12:00:00-05:00'));
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const button = (name) => page.getByRole('button', { name, exact: true });
      const click = async (name) => {
        await button(name).click();
        await page.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      };
      const field = (name) => page.getByRole('textbox', { name, exact: true });
      const inspect = async (name) => {
        const scope = (await page.getByRole('dialog').count()) ? '[role=dialog]' : '#root';
        const problems = await page
          .locator(`${scope} input, ${scope} textarea`)
          .evaluateAll((es) =>
            es
              .filter(
                (e) =>
                  e.getClientRects().length &&
                  !e.closest('[inert],[aria-hidden=true]') &&
                  !e.getAttribute('aria-label') &&
                  !e.labels?.length,
              )
              .map((e) => e.outerHTML.slice(0, 120)),
          );
        assert.deepEqual(problems, [], name + ': unnamed fields');
        const overflow = await page.locator(`${scope} *`).evaluateAll((es) =>
          es
            .filter((e) => {
              if (!e.textContent?.trim() || e.closest('[inert],[aria-hidden=true]')) return false;
              const r = e.getBoundingClientRect();
              if (!r.width || !r.height || (r.left >= -1 && r.right <= innerWidth + 1))
                return false;
              for (let n = e.parentElement; n; n = n.parentElement) {
                const s = getComputedStyle(n);
                if (['auto', 'scroll'].includes(s.overflowX) && n.scrollWidth > n.clientWidth + 1)
                  return false;
              }
              return true;
            })
            .map((e) => e.textContent.slice(0, 80))
            .slice(-8),
        );
        assert.deepEqual(overflow, [], name + ': horizontal overflow');
        await page.screenshot({ path: path.join(output, `${name}-${width}.png`) });
        results.push({ width, mode, screen: name, namedFields: 'pass', overflow: 'pass' });
      };
      await page.goto(process.env.TRIFELLE_QA_URL || 'http://127.0.0.1:4177/');
      await click('Explore with sample data');
      await page.getByRole('tab', { name: 'Your data', exact: true }).click();
      await click('Alerts');
      await page.getByRole('heading', { name: 'Alerts', exact: true }).waitFor();
      for (const name of ['Period heads-up', 'Period logging check-in', 'Estimated fertile window'])
        assert.equal(await page.getByRole('checkbox', { name, exact: true }).isDisabled(), true);
      await inspect('alerts');
      await click('Review history and estimate settings');
      await page
        .getByRole('radio', { name: 'Same pattern; none of the situations below', exact: true })
        .click();
      await page
        .getByRole('checkbox', {
          name: 'These starts are complete and belong to my current pattern',
          exact: true,
        })
        .click();
      await field('Usual cycle length · optional').fill('29');
      await click('Cancel changes');
      await click('Keep editing');
      assert.equal(
        await field('Usual cycle length · optional').inputValue(),
        '29',
        'Keep editing lost draft',
      );
      await inspect('history');
      await click('Save alert settings');
      await click('Configure period heads-up');
      await field('Days before the early estimate').fill('4');
      await field('Heads-up local time (HH:MM)').fill('08:15');
      await page
        .getByRole('checkbox', { name: 'Also remind me one day before', exact: true })
        .click();
      await click('Save alert settings');
      await click('Configure period logging check-in');
      await field('Days after the expected start').fill('7');
      await click('Save alert settings');
      await click('Configure estimated fertile window');
      await inspect('fertility');
      await click('Save alert settings');
      await click('Add cycle-day reminder');
      await field('Reminder title').fill('Fictional day 14 plan');
      await field('Private reminder notes').fill('Fictional private notes\nFollow my own plan.');
      await field('Remind me on days').fill('0');
      await click('Save cycle-day reminder');
      await page.getByRole('alert').waitFor();
      await field('Remind me on days').fill('14, 29');
      await click('Cancel changes');
      await click('Keep editing');
      assert.equal(await field('Reminder title').inputValue(), 'Fictional day 14 plan');
      assert.match(await field('Private reminder notes').inputValue(), /private notes/);
      assert.match(await page.getByRole('dialog').innerText(), /One start is enough/);
      assert.equal(await field('Remind me on days').inputValue(), '14, 29');
      await inspect('cycle-form');
      await click('Save cycle-day reminder');
      await click('Edit cycle reminder: Fictional day 14 plan');
      await page
        .getByRole('radio', { name: 'Choose day 1 from my treatment plan', exact: true })
        .click();
      assert.equal(await field('Day 1 date (YYYY-MM-DD)').inputValue(), '');
      await click('Save cycle-day reminder');
      assert.match(await page.getByRole('alert').innerText(), /date your plan counts as day 1/);
      await field('Day 1 date (YYYY-MM-DD)').fill('2026-12-01');
      await field('Repeat every how many days?').fill('28');
      await click('Save cycle-day reminder');
      assert.match(await page.getByRole('alert').innerText(), /must include day 29/);
      await field('Repeat every how many days?').fill('30');
      await page.getByRole('radio', { name: 'Follow recorded period starts', exact: true }).click();
      await page
        .getByRole('radio', { name: 'Choose day 1 from my treatment plan', exact: true })
        .click();
      assert.equal(await field('Day 1 date (YYYY-MM-DD)').inputValue(), '2026-12-01');
      assert.match(await page.getByRole('dialog').innerText(), /Day 14 · Dec 14, 2026 at 09:00/);
      assert.match(await page.getByRole('dialog').innerText(), /Day 29 · Dec 29, 2026 at 09:00/);
      await inspect('treatment-form');
      await click('Save cycle-day reminder');
      await click('Edit cycle reminder: Fictional day 14 plan');
      assert.equal(await field('Remind me on days').inputValue(), '14, 29');
      assert.equal(await field('Repeat every how many days?').inputValue(), '30');
      await page
        .getByRole('checkbox', { name: 'Repeat this treatment schedule', exact: true })
        .click();
      await inspect('treatment-once');
      await click('Save cycle-day reminder');
      await click('Pause cycle reminder: Fictional day 14 plan');
      await click('Resume cycle reminder: Fictional day 14 plan');
      await click('Notification privacy');
      await page
        .getByRole('checkbox', {
          name: 'Show alert titles and period/fertility wording in notifications',
          exact: true,
        })
        .click();
      await inspect('privacy');
      await click('Save alert settings');
      await click('Notification privacy');
      await page.screenshot({ path: path.join(output, `privacy-reopened-${width}.png`) });
      fs.writeFileSync(
        path.join(output, `privacy-reopened-${width}.txt`),
        await page.locator('body').innerText(),
      );
      assert.equal(
        await page
          .getByRole('checkbox', {
            name: 'Show alert titles and period/fertility wording in notifications',
            exact: true,
          })
          .isChecked(),
        true,
      );
      await click('Cancel changes');
      await click('Discard changes');
      await click('Delete options: Fictional day 14 plan');
      await click('Keep cycle reminder');
      await click('Manage medication schedules');
      await click('Alerts and care reminders');
      if (width === 320) {
        await page.evaluate(() => {
          for (const e of document.querySelectorAll('#root *')) {
            if (!e.getClientRects().length || e.closest('[inert],[aria-hidden=true]')) continue;
            if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) {
              const s = getComputedStyle(e);
              const h = parseFloat(s.lineHeight);
              e.style.fontSize = parseFloat(s.fontSize) * 2 + 'px';
              if (Number.isFinite(h)) e.style.lineHeight = h * 2 + 'px';
            }
          }
        });
        await inspect('large-text');
      }
      await button('Back to Your data').first().click();
      assert.deepEqual(errors, [], 'browser runtime errors');
      await context.close();
    }
    fs.writeFileSync(path.join(output, 'browser-results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify({ passed: true, checks: results.length, widths: [320, 390, 1280] }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
