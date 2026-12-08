import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDoctorReport,
  defaultReportOptions,
  type DoctorReport,
} from '../src/domain/report.ts';
import { checkReportText } from '../src/domain/reportText.ts';
import { reportIssuePage, reportPreviewPage } from '../src/domain/reportReview.ts';
import { emptyEntry, emptyJournal } from '../src/domain/journal.ts';

const date = '2026-12-08';
const fixture = (): DoctorReport => ({
  from: date,
  through: date,
  generatedOn: date,
  sample: true,
  included: ['Notes and context'],
  sections: [
    { title: 'Empty section', explanation: 'No observations.', blocks: [] },
    {
      title: 'Journal notes',
      explanation: 'Fictional notes.',
      blocks: Array.from({ length: 57 }, (_, i) => ({
        heading: `Record ${i + 1}`,
        paragraphs: [`Fictional record ${i + 1}${i === 49 ? ' 🦄' : ''}`],
      })),
    },
  ],
});

test('preview pages cover all report items exactly once without altering the PDF snapshot', () => {
  const report = fixture();
  const original = structuredClone(report);
  const visited = [0, 1, 2].flatMap((page) => reportPreviewPage(report, 1, page)!.blocks);
  assert.deepEqual(visited, report.sections[1]!.blocks);
  assert.deepEqual(report, original);
  assert.equal(report.sections[1]!.blocks.length, 57, 'PDF retains all items after preview paging');
  assert.equal(
    checkReportText(report).issues.length,
    1,
    'Warning exists before the affected page is viewed',
  );
});

test('empty, removed and shorter sections have safe preview positions', () => {
  const report = fixture();
  assert.equal(reportPreviewPage(report, 0, 400)!.page, 0);
  assert.equal(reportPreviewPage(report, 0)!.end, 0);
  assert.equal(reportPreviewPage(report, 1, -9)!.page, 0);
  assert.equal(reportPreviewPage(report, 1, NaN)!.page, 0);
  assert.equal(reportPreviewPage(report, 1, 90)!.page, 2);
  report.sections[1]!.blocks = report.sections[1]!.blocks.slice(0, 3);
  assert.equal(reportPreviewPage(report, 1, 2)!.page, 0);
  assert.equal(reportPreviewPage(report, 1, 2)!.end, 3);
  report.sections.pop();
  assert.equal(reportPreviewPage(report, 1, 2), null);
});

test('an issue in a later page identifies the exact section, item and paragraph', () => {
  const report = fixture();
  const issue = checkReportText(report).issues[0]!;
  assert.deepEqual(issue.target, {
    kind: 'block',
    sectionIndex: 1,
    blockIndex: 49,
    paragraphIndex: 0,
  });
  assert.deepEqual(reportIssuePage(report, issue.target), {
    sectionIndex: 1,
    page: 2,
    blockIndex: 49,
  });
  assert.match(issue.description, /Record 50/);
  assert.match(issue.characters[0]!, /U\+1F984/);
  report.sections.reverse();
  assert.equal(checkReportText(report).issues[0]!.target.kind, 'block');
  assert.deepEqual(reportIssuePage(report, checkReportText(report).issues[0]!.target), {
    sectionIndex: 0,
    page: 2,
    blockIndex: 49,
  });
});

test('all issues remain navigable beyond the five-field warning summary', () => {
  const report = fixture();
  report.sections[1]!.blocks.forEach((block, i) => {
    block.heading += i % 2 ? ' 🦄' : '';
    block.paragraphs = ['🦄', '👩\u200d⚕\ufe0f'];
  });
  const check = checkReportText(report);
  assert.equal(check.issues.length, 142);
  assert.match(check.warning, /137 more affected text fields/);
  for (const issue of check.issues) {
    const target = reportIssuePage(report, issue.target)!;
    const page = reportPreviewPage(report, target.sectionIndex, target.page)!;
    assert.ok(target.blockIndex! >= page.start && target.blockIndex! < page.end);
  }
});

test('report metadata, section headings and explanations have non-record issue targets', () => {
  const report = fixture();
  report.included = ['🦄'];
  report.sections[0]!.title += ' 🦄';
  report.sections[0]!.explanation += ' 🦄';
  const issues = checkReportText(report).issues;
  assert.deepEqual(issues[0]!.target, { kind: 'details' });
  assert.equal(reportIssuePage(report, issues[0]!.target), null);
  assert.deepEqual(issues[1]!.target, { kind: 'section', sectionIndex: 0, field: 'title' });
  assert.deepEqual(issues[2]!.target, { kind: 'section', sectionIndex: 0, field: 'explanation' });
  assert.deepEqual(reportIssuePage(report, issues[2]!.target), {
    sectionIndex: 0,
    page: 0,
    blockIndex: null,
  });
  assert.equal(
    reportIssuePage(report, { kind: 'block', sectionIndex: 1, blockIndex: 99, paragraphIndex: 0 }),
    null,
  );
});

test('privacy choices regenerate the complete snapshot and remove excluded issue locations', () => {
  const journal = emptyJournal(date);
  journal.entries[date] = {
    ...emptyEntry(),
    flowRecorded: true,
    flow: 'light',
    note: 'PRIVATE 🦄',
  };
  const options = defaultReportOptions(date);
  const excluded = createDoctorReport(journal, options, date);
  assert.equal(checkReportText(excluded).issues.length, 0);
  assert.ok(!JSON.stringify(excluded).includes('PRIVATE'));
  const included = createDoctorReport(
    journal,
    { ...options, sections: { ...options.sections, notes: true } },
    date,
  );
  const issue = checkReportText(included).issues[0]!;
  const target = reportIssuePage(included, issue.target)!;
  assert.equal(
    reportPreviewPage(included, target.sectionIndex, target.page)!.blocks[target.blockIndex!]!
      .paragraphs[0],
    'PRIVATE 🦄',
  );
  assert.equal(journal.entries[date]!.note, 'PRIVATE 🦄');
  assert.equal(checkReportText(createDoctorReport(journal, options, date)).warning, '');
});
