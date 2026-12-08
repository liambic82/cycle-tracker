// Fictional data only. Generates a design fixture, not an application feature.
import { mkdir, writeFile } from 'node:fs/promises';
import { demoJournal } from '../src/data/demo.ts';
import { addDays } from '../src/domain/dates.ts';
import { emptyEntry } from '../src/domain/journal.ts';
import { createDoctorReport, defaultReportOptions } from '../src/domain/report.ts';
import { checkReportText } from '../src/domain/reportText.ts';

const through = '2026-12-06';
const journal = demoJournal(through);
for (let offset = 0; offset < 365; offset++) {
  const day = addDays(through, -offset);
  if (!journal.entries[day])
    journal.entries[day] = {
      ...emptyEntry(),
      flowRecorded: true,
      flow: 'none',
      symptoms: offset % 4 === 0 ? ['Fatigue'] : [],
      note:
        offset % 11 === 0
          ? `Fictional note for ${day}. I would like to discuss this record at my next visit.`
          : '',
    };
}
const options = { ...defaultReportOptions(through), from: addDays(through, -364) };
options.sections.notes = true;
const ready = createDoctorReport(journal, options, through, true);
if (checkReportText(ready).warning)
  throw new Error('Ready fixture must export without a character warning.');
const warning = structuredClone(ready);
const notes = warning.sections.find((s) => s.title === 'Journal notes');
notes.blocks.push({ heading: through, paragraphs: ['Fictional note: a quiet evening helped. 🦄'] });
const warningCheck = checkReportText(warning);
if (!warningCheck.warning.includes('U+1F984'))
  throw new Error('Warning fixture must identify its unsupported character.');
const empty = structuredClone(ready);
for (const section of empty.sections) section.blocks = [];
const withoutNotes = createDoctorReport(
  journal,
  { ...options, sections: { ...options.sections, notes: false } },
  through,
  true,
);
const out = 'docs/design/report-review-2026-12-08';
await mkdir(out, { recursive: true });
await writeFile(
  `${out}/sample-reports.js`,
  `// Generated fictional reports. No health records.\nwindow.PROPOSAL_REPORTS = ${JSON.stringify({ ready, warning, empty, withoutNotes }, null, 2)};\n`,
);
console.log(
  JSON.stringify(
    ready.sections.map((section) => ({ section: section.title, items: section.blocks.length })),
  ),
);
