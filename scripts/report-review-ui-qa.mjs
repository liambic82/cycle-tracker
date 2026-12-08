// Production web app; fresh browser contexts and encrypted fictional fixtures only.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { demoJournal } from '../src/data/demo.ts';
import { emptyEntry } from '../src/domain/journal.ts';
import { addDays } from '../src/domain/dates.ts';
import { newKey, seal } from '../src/domain/vault.ts';
import { createDoctorReport, defaultReportOptions } from '../src/domain/report.ts';
import { checkReportText } from '../src/domain/reportText.ts';
import { PALETTES, BACKGROUNDS, defaultAppearance } from '../src/domain/appearance.ts';
import { verifyTaggedPdf } from './verify-tagged-pdf.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TRIFELLE_PLAYWRIGHT_MODULE || 'playwright');
const out = resolve('artifacts/qa/report-review');
await mkdir(out, { recursive: true });
const today = '2026-12-08';
const from = addDays(today, -364);
const passphrase = 'Fictional review testing only 2026';
const key = await newKey(passphrase, randomBytes);
const journal = demoJournal(today);
for (let i = 0; i < 365; i++) {
  const day = addDays(from, i);
  journal.entries[day] = {
    ...(journal.entries[day] ?? emptyEntry()),
    flowRecorded: true,
    note: `Fictional report item ${i + 1} on ${day}. Review marker ${i + 1}.`,
  };
}
const warningJournal = structuredClone(journal);
for (const i of [250, 364]) warningJournal.entries[addDays(from, i)].note += ' 🦄';
const options = { ...defaultReportOptions(today), from };
options.sections.notes = true;
const expected = createDoctorReport(journal, options, today);
const warningReport = createDoctorReport(warningJournal, options, today);
const warningTarget = checkReportText(warningReport).issues[0].target;
assert.equal(warningTarget.kind, 'block');
const fixtures = {
  ready: seal(journal, key, randomBytes),
  warning: seal(warningJournal, key, randomBytes),
};
const results = [];
const cases = process.env.TRIFELLE_REVIEW_PALETTES
  ? PALETTES.map((palette, i) => ({
      name: palette.id,
      width: 390,
      mode: i % 2 ? 'dark' : 'light',
      palette: palette.id,
      background: BACKGROUNDS.find((art) => art.palette === palette.id)?.id ?? 'wash',
    }))
  : [
      { name: 'phone', width: 390, mode: 'light', warning: true },
      { name: 'narrow', width: 320, mode: 'light', warning: true, enlarged: true },
      { name: 'dark', width: 390, mode: 'dark', warning: true },
      { name: 'desktop', width: 1365, mode: 'light', warning: false },
    ];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const scenario of cases) {
    if (process.env.TRIFELLE_REVIEW_CASE && scenario.name !== process.env.TRIFELLE_REVIEW_CASE)
      continue;
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: 950 },
      colorScheme: scenario.mode,
      reducedMotion: 'reduce',
      timezoneId: 'America/New_York',
      acceptDownloads: true,
      serviceWorkers: 'block',
    });
    await context.addInitScript(
      ({ vault, appearance }) => {
        localStorage.setItem('cycle-tracker.encrypted-vault.v1', vault);
        localStorage.setItem('cycle-tracker.appearance.v1', JSON.stringify(appearance));
      },
      {
        vault: fixtures[scenario.warning ? 'warning' : 'ready'],
        appearance: {
          ...defaultAppearance(),
          palette: scenario.palette ?? 'plum',
          mode: scenario.mode,
          background: scenario.background ?? 'plain',
        },
      },
    );
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.clock.setFixedTime(new Date(`${today}T12:00:00-05:00`));
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const click = async (name) => {
      await button(name).click();
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
    };
    const record = (check, details = {}) => {
      results.push({ scenario: scenario.name, check, pass: true, ...details });
      console.log(`${scenario.name}: ${check}`);
    };
    const inspect = async (name) => {
      const bounds = await page.evaluate(() => {
        const bar = document
          .querySelector('[data-testid="report-export-bar"]')
          .getBoundingClientRect();
        const controls = [...document.querySelectorAll('[role="button"]')].filter(
          (e) => e.textContent === 'Export PDF',
        );
        const exp = controls[0].getBoundingClientRect();
        const tabs = [...document.querySelectorAll('[role="tab"]')]
          .map((e) => e.getBoundingClientRect())
          .filter((b) => b.width && b.x < innerWidth);
        const bottomTabs = tabs.filter((b) => b.y > innerHeight / 2);
        const overflow = [...document.querySelectorAll('[data-testid="doctor-report-review"] *')]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && (b.right > innerWidth + 1 || b.left < -1);
          })
          .map((e) => e.textContent.slice(0, 80));
        const scrolls = [...document.querySelectorAll('div')].filter(
          (e) =>
            ['auto', 'scroll'].includes(getComputedStyle(e).overflowY) &&
            e.scrollHeight > e.clientHeight + 1,
        );
        return {
          bar: { top: bar.top, bottom: bar.bottom },
          exp: { top: exp.top, bottom: exp.bottom, height: exp.height },
          tabsTop: bottomTabs.length ? Math.min(...bottomTabs.map((b) => b.top)) : innerHeight,
          overflow,
          scrolls: scrolls.length,
          height: innerHeight,
        };
      });
      assert.deepEqual(bounds.overflow, []);
      assert.ok(bounds.exp.top >= 0 && bounds.exp.bottom <= bounds.height);
      assert.ok(bounds.bar.bottom <= bounds.tabsTop + 1);
      assert.ok(bounds.exp.height >= 48);
      assert.ok(bounds.scrolls <= 1, 'No nested scrolling record list');
      await page.screenshot({ path: resolve(out, `${scenario.name}-${name}.png`) });
      record(name, { bounds });
    };
    try {
      await page.goto(process.env.TRIFELLE_QA_URL || 'http://127.0.0.1:4185/');
      await page.getByRole('textbox', { name: 'Passphrase', exact: true }).fill(passphrase);
      await click('Unlock journal');
      await page.getByRole('tab', { name: 'Your data', exact: true }).click();
      await click('Create doctor summary');
      await page.getByRole('textbox', { name: 'Report start date', exact: true }).fill(from);
      await page
        .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
        .check();
      const start = performance.now();
      await click('Preview doctor summary');
      await page.getByTestId('doctor-report-review').waitFor();
      record('long-report-open', { desktopBrowserMs: Math.round(performance.now() - start) });
      assert.equal(
        await page.locator('[data-testid^="report-section-body-"]').count(),
        scenario.width >= 1200 ? 1 : 0,
      );
      if (scenario.enlarged)
        await page.addStyleTag({
          content:
            '[data-testid="doctor-report-review"] [dir="auto"], [data-testid="report-export-bar"] [dir="auto"] {font-size:22px !important;line-height:32px !important;}',
        });
      await inspect('overview');
      if (process.env.TRIFELLE_REVIEW_PALETTES) {
        await click('Review Journal notes, 365 items');
        await inspect('expanded');
        assert.deepEqual(errors, []);
        continue;
      }
      if (scenario.warning) {
        const sectionControl = button('Review Flow and bleeding observations, 366 items');
        await sectionControl.focus();
        await page.keyboard.press('Enter');
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        );
        assert.equal(await sectionControl.evaluate((e) => e === document.activeElement), true);
        assert.equal(await sectionControl.getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Space');
        assert.equal(await sectionControl.getAttribute('aria-expanded'), 'false');
        record('keyboard-section-toggle-retains-control-focus');

        assert.equal(await button('Export PDF').isDisabled(), true);
        assert.match(await page.getByRole('alert').innerText(), /Issue 1 of 2/);
        await click('View affected text');
        const target = page.getByTestId(
          `report-block-${warningTarget.sectionIndex}-${warningTarget.blockIndex}`,
        );
        await target.waitFor();
        assert.equal(await page.locator('[data-testid^="report-block-"]').count(), 20);
        assert.ok(await target.evaluate((e) => e.contains(document.activeElement)));
        await inspect('warning-jump');
        await button('Next 20 items in Journal notes').click();
        await page.getByTestId(`report-block-${warningTarget.sectionIndex}-260`).waitFor();
        assert.equal(await button('Export PDF').isDisabled(), true);
        await click('Next issue');
        await click('View affected text');
        await page.getByTestId(`report-block-${warningTarget.sectionIndex}-364`).waitFor();
        assert.equal(await page.locator('[data-testid^="report-block-"]').count(), 5);
        record('paging-and-multiple-issue-targets');
        // Switching views keeps the selected section and page, including folding-style resizing.
        await page.setViewportSize({ width: 1365, height: 950 });
        await page.getByTestId('report-section-index').waitFor();
        await page.setViewportSize({ width: scenario.width, height: 950 });
        await page.getByTestId(`report-block-${warningTarget.sectionIndex}-364`).waitFor();
        record('resize-retains-selected-page');
        await click('Change report choices');
        await page
          .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
          .uncheck();
        await click('Preview doctor summary');
        assert.equal(await page.getByRole('alert').count(), 0);
        assert.equal(await page.getByText(/Fictional report item/).count(), 0);
        await click('Included & excluded');
        assert.match(await page.getByText(/^Excluded:/).innerText(), /Notes and context/);
        record('privacy-regeneration-clears-excluded-issues');
      } else {
        await click('Review Journal notes, 365 items');
        await inspect('expanded');
        await button('Next 20 items in Journal notes').scrollIntoViewIfNeeded();
        const indexBounds = await page.getByTestId('report-section-index').boundingBox();
        assert.ok(
          indexBounds.y >= 0 && indexBounds.y < 100,
          'Desktop index stays available while reading',
        );
        await click('Next 20 items in Journal notes');
        assert.match(
          await page.evaluate(() => document.activeElement.textContent),
          /Journal notes/,
        );
        await button('Next 20 items in Journal notes').scrollIntoViewIfNeeded();
        await page.route('**/*.ttf', (route) => route.fulfill({ status: 503, body: '' }));
        await click('Export PDF');
        await page.getByRole('alert').waitFor();
        await page.waitForFunction(() => {
          const r = document.querySelector('[role="alert"]').getBoundingClientRect();
          return r.top >= 0 && r.bottom < innerHeight;
        });
        assert.match(await page.getByTestId('report-export-bar').innerText(), /Export failed/);
        assert.equal(await button('Export PDF').isDisabled(), false);
        await page.unroute('**/*.ttf');
        await inspect('export-error');
        record('export-error-visible-and-retryable');
        const pending = page.waitForEvent('download');
        await click('Export PDF');
        const file = resolve(out, 'complete-report.pdf');
        await (await pending).saveAs(file);
        const pdf = await verifyTaggedPdf(await readFile(file), expected);
        record('complete-export-including-unviewed-pages', pdf);
      }
      if (scenario.name === 'phone') {
        const downloads = [];
        page.on('download', (download) => downloads.push(download.suggestedFilename()));
        let release, seen;
        const gate = new Promise((r) => {
          release = r;
        });
        const requested = new Promise((r) => {
          seen = r;
        });
        await page.route('**/*.ttf', async (route) => {
          seen();
          await gate;
          await route.continue();
        });
        await click('Export PDF');
        await Promise.race([
          requested,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Font request was not intercepted')), 15000),
          ),
        ]);
        await click('Change report choices');
        release();
        await page.waitForTimeout(1500);
        await page.unroute('**/*.ttf');
        assert.deepEqual(downloads, []);
        assert.equal(await page.getByTestId('report-export-bar').count(), 0);
        record('change-choices-cancels-pending-export');
        // Empty selected sections remain exportable, with no stale preview state.
        for (const control of await page.getByRole('switch').all()) await control.uncheck();
        await page
          .getByRole('switch', { name: 'Include Notes and context in PDF', exact: true })
          .check();
        await page
          .getByRole('textbox', { name: 'Report start date', exact: true })
          .fill('2025-01-01');
        await page
          .getByRole('textbox', { name: 'Report end date', exact: true })
          .fill('2025-01-02');
        await click('Preview doctor summary');
        await page.getByText('No records in this selection', { exact: true }).waitFor();
        assert.equal(await button('Export PDF').isDisabled(), false);
        await inspect('empty-selection');
        for (const destination of ['navigation', 'lock']) {
          let releasePending, fontSeen;
          const blocked = new Promise((r) => {
            releasePending = r;
          });
          const fontRequested = new Promise((r) => {
            fontSeen = r;
          });
          await page.route('**/*.ttf', async (route) => {
            fontSeen();
            await blocked;
            await route.continue();
          });
          const prior = downloads.length;
          await click('Export PDF');
          await Promise.race([
            fontRequested,
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Font request was not intercepted')), 15000),
            ),
          ]);
          if (destination === 'lock') await click('Lock journal');
          else await page.getByRole('tab', { name: 'Calendar', exact: true }).click();
          releasePending();
          await page.waitForTimeout(1000);
          await page.unroute('**/*.ttf');
          assert.equal(downloads.length, prior);
          assert.equal(await page.getByTestId('report-export-bar').count(), 0);
          if (destination === 'lock') {
            await page.getByRole('textbox', { name: 'Passphrase', exact: true }).fill(passphrase);
            await click('Unlock journal');
          }
          await page.getByRole('tab', { name: 'Your data', exact: true }).click();
          await click('Create doctor summary');
          await click('Preview doctor summary');
          record(`${destination}-cancels-pending-export`);
        }
      }
      await page.getByRole('tab', { name: 'Calendar', exact: true }).click();
      assert.equal(await page.getByTestId('report-export-bar').count(), 0);
      assert.deepEqual(errors, []);
      record('navigation-removes-actions-without-page-errors');
    } catch (error) {
      await page.screenshot({ path: resolve(out, `${scenario.name}-failure.png`) });
      await writeFile(
        resolve(out, `${scenario.name}-failure.txt`),
        await page.locator('body').innerText(),
      );
      throw error;
    } finally {
      await context.close();
    }
  }
  await writeFile(
    resolve(out, process.env.TRIFELLE_REVIEW_PALETTES ? 'palettes.json' : 'results.json'),
    JSON.stringify(results, null, 2),
  );
} finally {
  await browser.close();
}
