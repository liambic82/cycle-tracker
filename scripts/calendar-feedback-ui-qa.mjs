// Production browser checks with an encrypted fictional journal in fresh contexts.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { emptyJournal, updateEntry } from '../src/domain/journal.ts';
import { applyPeriodRange } from '../src/domain/periodRange.ts';
import { newKey, seal, openVaultWithKey } from '../src/domain/vault.ts';
import { defaultAppearance } from '../src/domain/appearance.ts';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TRIFELLE_PLAYWRIGHT_MODULE || 'playwright');
const { readVault, VAULT } = require('./browser-storage-qa.cjs');
const origin = process.env.TRIFELLE_QA_URL || 'http://127.0.0.1:4187/';
const out = 'artifacts/qa/calendar-feedback';
await mkdir(out, { recursive: true });
const today = '2026-12-09';
const passphrase = 'Fictional calendar review 2026';
const key = await newKey(passphrase, randomBytes);
let source = emptyJournal(today);
for (const [start, end] of [
  ['2026-10-01', '2026-10-05'],
  ['2026-10-29', '2026-11-02'],
  ['2026-11-26', '2026-11-30'],
])
  source = applyPeriodRange(source, { start, end, flow: 'unspecified' }, today);
source = updateEntry(source, '2026-07-03', {
  flow: 'heavy',
  note: 'FICTIONAL retained note',
  symptoms: ['Cramps'],
  cramps: 4,
});
source.selectedDate = '2026-04-17';
const encrypted = seal(source, key, randomBytes);
const results = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const scenario of [
    { name: 'phone', width: 390, mode: 'light' },
    { name: 'narrow', width: 320, mode: 'light' },
    { name: 'dark', width: 390, mode: 'dark' },
    { name: 'desktop', width: 1365, mode: 'light' },
  ]) {
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: 950 },
      colorScheme: scenario.mode,
      timezoneId: 'America/New_York',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    await page.clock.setFixedTime(new Date('2026-12-09T12:00:00-05:00'));
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const click = async (name) => {
      await button(name).click();
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
    };
    const unlock = async () => {
      await page.getByRole('textbox', { name: 'Passphrase', exact: true }).fill(passphrase);
      await click('Unlock journal');
      await page.getByRole('heading', { name: 'Your calendar', exact: true }).waitFor();
    };
    const check = (name) => {
      results.push({ scenario: scenario.name, check: name, pass: true });
      console.log(scenario.name + ': ' + name);
    };
    const capture = async (name) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ path: `${out}/${scenario.name}-${name}.png` });
    };
    try {
      await page.goto(origin);
      await button('Create my journal').waitFor();
      await page.evaluate(
        ({ encrypted, VAULT, appearance }) => {
          localStorage.setItem(VAULT, encrypted);
          localStorage.setItem('cycle-tracker.appearance.v1', JSON.stringify(appearance));
        },
        {
          encrypted,
          VAULT,
          appearance: { ...defaultAppearance(), mode: scenario.mode, background: 'plain' },
        },
      );
      await page.reload();
      await unlock();
      assert.equal(
        await readVault(page),
        encrypted,
        'Unlock must not rewrite the encrypted journal to reset its selected date',
      );
      assert.equal(
        await page
          .getByRole('button', { name: /^December 9, 2026, today/ })
          .getAttribute('aria-pressed'),
        'true',
      );
      assert.equal(
        await page
          .getByRole('button', { name: /^Show (November 2026|December 2026|January 2027)$/ })
          .count(),
        3,
      );
      await capture('home-today');
      await page.getByRole('button', { name: /^December 3, 2026, cycle day 8/ }).click();
      await page.getByText('Cycle day 8', { exact: true }).waitFor();
      assert.equal(
        await page.getByRole('button', { name: 'Close daily journal', exact: true }).count(),
        0,
      );
      assert.equal(
        await readVault(page),
        encrypted,
        'Selection must not create or save a health entry',
      );
      await capture('home-selected');
      await page.getByRole('button', { name: /^December 10, 2026,/ }).click();
      await page.getByText('Cycle day unknown', { exact: true }).waitFor();
      await page.getByRole('button', { name: /^December 3, 2026, cycle day 8/ }).click();
      await click('Add Details for December 3, 2026');
      await button('Close daily journal').waitFor();
      await click('Close daily journal');
      await click('Show November 2026');
      await page.getByRole('button', { name: /^November 28, 2026, cycle day 3/ }).click();
      await page.getByRole('tab', { name: 'Your history', exact: true }).click();
      await page
        .getByRole('img', {
          name: 'Cycle length, cycle starting November 26, 2026: not yet recorded',
          exact: true,
        })
        .waitFor();
      const chartDates = await page
        .getByRole('img', { name: /^Cycle length, cycle starting/ })
        .allTextContents();
      assert.equal(chartDates.length, 3);
      assert.ok(
        chartDates[0].includes('Nov 26') &&
          chartDates[1].includes('Oct 29') &&
          chartDates[2].includes('Oct 1'),
      );
      await capture('history');
      await page.getByRole('tab', { name: 'Calendar', exact: true }).click();
      await page.getByRole('heading', { name: 'November 2026', exact: true }).waitFor();
      await click('Go to Calendar');
      await click('Calendar history');
      await click('Find date');
      await page.getByRole('textbox', { name: 'Jump to date', exact: true }).fill('2026-10-01');
      await click('Go to date');
      await capture('archive');
      await click('Year');
      await click('Previous year');
      await click('Open July 2025');
      await page.getByRole('heading', { name: 'July 2025', exact: true }).waitFor();
      await click('Back to Calendar');
      await click('Today');
      await page.getByRole('heading', { name: 'December 2026', exact: true }).waitFor();
      // The home scroll remains bounded and can return to zero without prepending months.
      const homeScroll = page.getByRole('heading', { name: 'Your calendar', exact: true });
      const scrollState = await homeScroll.evaluate((element) => {
        let p = element.parentElement;
        while (p && !['auto', 'scroll'].includes(getComputedStyle(p).overflowY))
          p = p.parentElement;
        if (!p) throw Error('Home scroll owner missing');
        const height = p.scrollHeight;
        p.scrollTop = height;
        p.dispatchEvent(new Event('scroll'));
        p.scrollTop = 0;
        p.dispatchEvent(new Event('scroll'));
        return { height, after: p.scrollHeight, top: p.scrollTop };
      });
      assert.equal(scrollState.height, scrollState.after);
      assert.equal(scrollState.top, 0);
      check('fresh today, select/details, tab return, archive/year/date and bounded Home scroll');
      if (scenario.name === 'phone') {
        await click('Add period');
        await click('December 2026 · choose month / year');
        await click('July 2026');
        await click('Start Jul 1, 2026');
        await click('Finish Jul 5, 2026');
        await button('Flow on Jul 3, 2026: Heavy').waitFor();
        for (const [day, current, value] of [
          ['1', 'Bleeding · level not set', 'Light'],
          ['2', 'Bleeding · level not set', 'Heavy'],
          ['3', 'Heavy', 'Medium'],
        ]) {
          await click(`Flow on Jul ${day}, 2026: ${current}`);
          await click(value);
        }
        await capture('daily-flow');
        await click('Save period');
        await page.getByText('Period added:', { exact: false }).waitFor();
        // Wait for saved persistence feedback, then compare the actual encrypted result.
        await page.getByText('Saved on this device', { exact: true }).first().waitFor();
        const actual = openVaultWithKey(await readVault(page), key);
        const expected = applyPeriodRange(
          source,
          {
            start: '2026-07-01',
            end: '2026-07-05',
            flow: 'unspecified',
            dailyFlows: { '2026-07-01': 'light', '2026-07-02': 'heavy', '2026-07-03': 'medium' },
          },
          today,
        );
        expected.selectedDate = '2026-07-01';
        assert.deepEqual(actual, expected, 'Actual saved journal must match every expected field');
        check('individual day choices save atomically and retain complete existing records');
        const saved = await readVault(page);
        await page.reload();
        await unlock();
        assert.equal(await readVault(page), saved, 'Fresh unlock must not rewrite saved data');
        await page.getByRole('heading', { name: 'December 2026', exact: true }).waitFor();
        check('saved period survives reload and Home resets to today without a write');
        // Long ranges page normal document content; draft choices survive paging.
        await click('Add period');
        await click('December 2026 · choose month / year');
        await click('August 2026');
        await click('Start Aug 1, 2026');
        await click('Finish Aug 31, 2026');
        assert.equal(await page.getByRole('button', { name: /^Flow on / }).count(), 20);
        await click('Flow on Aug 1, 2026: Bleeding · level not set');
        await click('Light');
        await click('Next days');
        assert.equal(await page.getByRole('button', { name: /^Flow on / }).count(), 11);
        await click('Flow on Aug 31, 2026: Bleeding · level not set');
        await click('Heavy');
        await click('Previous days');
        await button('Flow on Aug 1, 2026: Light').waitFor();
        await click('Next days');
        await button('Flow on Aug 31, 2026: Heavy').waitFor();
        await click('Cancel');
        assert.equal(
          await readVault(page),
          saved,
          'Cancelling a paged draft must leave the saved journal unchanged',
        );
        await click('Add period');
        await click('Start Dec 1, 2026');
        await click('Only record the start for now');
        assert.equal(await page.getByRole('button', { name: /^Flow on / }).count(), 1);
        await button('Finish: Not entered').waitFor();
        await click('Cancel');
        assert.equal(await readVault(page), saved);
        check(
          'long-range paging retains draft values, cancellation is clean and start-only has one day',
        );
        await page.clock.setFixedTime(new Date('2027-01-01T12:00:00-05:00'));
        await button('Show February 2027').waitFor({ timeout: 35000 });
        assert.equal(await button('Show November 2026').count(), 0);
        await click('Today');
        await page.getByRole('heading', { name: 'January 2027', exact: true }).waitFor();
        assert.equal(
          await page
            .getByRole('button', { name: /^January 1, 2027, today/ })
            .getAttribute('aria-pressed'),
          'true',
        );
        assert.equal(await readVault(page), saved);
        await page.reload();
        await unlock();
        await page.getByRole('heading', { name: 'January 2027', exact: true }).waitFor();
        assert.equal(await readVault(page), saved);
        check('month/year rollover updates Home and fresh-session dates without a journal write');
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  await writeFile(
    `${out}/web-results.json`,
    JSON.stringify({ fictional: true, version: '0.36.0', results }, null, 2),
  );
} finally {
  key.key.fill(0);
  await browser.close();
}
