import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { fictionalJournal } from './fictional-journal.ts';
import { createDoctorReport, defaultReportOptions } from '../src/domain/report.ts';
import { createReportPdf } from '../src/domain/reportPdf.ts';
import { addDays } from '../src/domain/dates.ts';
import { verifyTaggedPdf } from './verify-tagged-pdf.mjs';

const out = 'artifacts/qa/pdf-accessibility';
await mkdir(out, { recursive: true });
const today = '2026-11-02';
const fonts = {
  regular: await readFile('assets/fonts/NotoSans-Regular.ttf'),
  bold: await readFile('assets/fonts/NotoSans-Bold.ttf'),
};
const standard = createDoctorReport(
  fictionalJournal(1825, today),
  {
    ...defaultReportOptions(today),
    from: addDays(today, -365),
  },
  today,
);
const journal = fictionalJournal(365, today);
let index = 0;
for (const [date, entry] of Object.entries(journal.entries)) {
  entry.note =
    `Fictional café observation ${index++}: naïve, résumé; office affinity.\n\n` +
    `Varying record ${date} with a deliberately long token ${date.repeat(20)}.\n` +
    `Unicode e\u0301 - Ångström; ${index} concerns for the next visit. `;
}
const options = { ...defaultReportOptions(today), from: '2025-11-03' };
options.sections.notes = true;
const stress = createDoctorReport(journal, options, today, true);
const privateJournal = fictionalJournal(1, today);
privateJournal.entries[today].note = 'EXCLUDED PRIVATE NOTE';
privateJournal.entries[today].sexualHealth = {
  activity: true,
  intensity: 'gentle',
  orgasm: true,
  libido: 'high',
};
const filtered = createDoctorReport(privateJournal, defaultReportOptions(today), today);
const baseline = process.env.TRIFELLE_PDF_BASELINE_MODULE
  ? (await import(pathToFileURL(resolve(process.env.TRIFELLE_PDF_BASELINE_MODULE)).href))
      .createReportPdf
  : null;
const results = [];
for (const [name, report] of [
  ['standard', standard],
  ['stress', stress],
  ['filtered', filtered],
]) {
  const bytes = await createReportPdf(report, fonts);
  await writeFile(`${out}/${name}.pdf`, bytes);
  await writeFile(`${out}/${name}-report.json`, JSON.stringify(report, null, 2));
  const result = { name, bytes: bytes.length, ...(await verifyTaggedPdf(bytes, report)) };
  if (name === 'stress') assert.ok(result.spanningParagraphs > 0);
  if (baseline) {
    const old = await baseline(report, fonts);
    await writeFile(`${out}/${name}-baseline.pdf`, old);
    await assert.rejects(verifyTaggedPdf(old, report), /must be tagged/);
  }
  results.push(result);
  console.log(JSON.stringify(result));
}
await writeFile(`${out}/reader-results.json`, JSON.stringify(results, null, 2));
