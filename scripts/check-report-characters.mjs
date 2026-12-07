// Fictional exports only. Uses a QA-only PDF.js install for cross-reader extraction.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { createReportPdf } from '../src/domain/reportPdf.ts';
import { createDoctorReport, defaultReportOptions } from '../src/domain/report.ts';
import { fictionalJournal } from './fictional-journal.ts';
import { addDays } from '../src/domain/dates.ts';
import { verifyTaggedPdf } from './verify-tagged-pdf.mjs';

const out = resolve('artifacts/qa/pdf-characters');
await mkdir(out, { recursive: true });
const fonts = {
  regular: await readFile('assets/fonts/NotoSans-Regular.ttf'),
  bold: await readFile('assets/fonts/NotoSans-Bold.ttf'),
  fallbacks: {
    symbols: await readFile('assets/fonts/NotoSansSymbols2-Regular.ttf'),
    cjk: await readFile('assets/fonts/NotoSansCJKjp-Regular.ttf'),
  },
};
const today = '2026-12-06';
const standard = createDoctorReport(
  fictionalJournal(1825, today),
  { ...defaultReportOptions(today), from: addDays(today, -365) },
  today,
);
const notes = fictionalJournal(365, today);
let index = 0;
for (const [date, entry] of Object.entries(notes.entries)) {
  entry.note =
    `Fictional café observation ${index++}: naïve, résumé; office affinity.\n\n` +
    `Varying record ${date} with a deliberately long token ${date.repeat(20)}.\n` +
    `Unicode e\u0301 - Ångström; ${index} concerns for the next visit. `;
}
const options = { ...defaultReportOptions(today), from: addDays(today, -365) };
options.sections.notes = true;
const stress = createDoctorReport(notes, options, today, true);
const multilingual = {
  from: today,
  through: today,
  generatedOn: today,
  sample: true,
  included: ['Fictional multilingual text'],
  sections: [
    {
      title: 'Fictional text / 文字 / 문자',
      explanation: 'Rendering samples, not health records or medical advice.',
      blocks: [
        {
          heading: 'Chinese / 中文',
          paragraphs: ['简体中文：今天记录睡眠。繁體中文：今天記錄睡眠。'],
        },
        {
          heading: 'Japanese / 日本語',
          paragraphs: ['ひらがな、カタカナ、日本語の記録。がぎぐげご、パピプペポ。'],
        },
        {
          heading: 'Korean / 한국어',
          paragraphs: ['한국어 기록: 오늘 수면을 기록합니다. 한글과 Latin mixed.'],
        },
        {
          heading: 'Symbols / ⚠ ♡ ☀ ✓',
          paragraphs: ['Temperature 37 ℃ / 98.6 °F; ↑ ↓ → ↗; ≤ ≥ ±; ♀ ♂; □ ☑ ✓ ♡ ♥ ⚠ ☀.'],
        },
        {
          heading: 'Accents and composition',
          paragraphs: ['café, e\u0301, Ångström, Ελληνικά, русский; \u1100\u1161 / 가.'],
        },
        {
          heading: 'Long mixed paragraph / 長文',
          paragraphs: ['中文、かな、カナ、한국어 ⚠ ♡ / café. '.repeat(500)],
        },
      ],
    },
  ],
};
// Keep a fixed baseline so future runs cannot accidentally compare against themselves.
const baselineSource = execFileSync('git', ['show', '8aa32e9:src/domain/reportPdf.ts'], {
  encoding: 'utf8',
})
  .replace("'pdf-lib'", JSON.stringify(import.meta.resolve('pdf-lib')))
  .replace("'@pdf-lib/fontkit'", JSON.stringify(import.meta.resolve('@pdf-lib/fontkit')))
  .replace(
    "'./reportPdfTags.ts'",
    JSON.stringify(pathToFileURL(resolve('src/domain/reportPdfTags.ts')).href),
  );
await writeFile(`${out}/baseline.mjs`, stripTypeScriptTypes(baselineSource));
const baseline = (await import(pathToFileURL(`${out}/baseline.mjs`).href)).createReportPdf;
const results = [];
for (const [name, report] of [
  ['standard', standard],
  ['stress', stress],
  ['multilingual', multilingual],
]) {
  const start = performance.now();
  const bytes = await createReportPdf(report, fonts);
  const generationMs = Math.round(performance.now() - start);
  await writeFile(`${out}/${name}.pdf`, bytes);
  await writeFile(`${out}/${name}-report.json`, JSON.stringify(report, null, 2));
  const result = {
    name,
    bytes: bytes.length,
    generationMs,
    ...(await verifyTaggedPdf(bytes, report)),
  };
  if (name !== 'multilingual') {
    const old = await baseline(report, fonts);
    await writeFile(`${out}/${name}-baseline.pdf`, old);
    const oldResult = await verifyTaggedPdf(old, report);
    assert.equal(result.pages, oldResult.pages);
  }
  results.push(result);
  console.log(JSON.stringify(result));
}
await writeFile(`${out}/results.json`, JSON.stringify(results, null, 2));
