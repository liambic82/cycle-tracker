import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFDict, PDFName } from 'pdf-lib';
import {
  checkReportText,
  cleanReportText,
  reportFontFor,
  reportTextRuns,
} from '../src/domain/reportText.ts';
import { REPORT_FONT_COVERAGE } from '../src/domain/reportFontCoverage.ts';
import { createReportPdf, layoutReport, wrapReportText } from '../src/domain/reportPdf.ts';
import {
  createDoctorReport,
  defaultReportOptions,
  type DoctorReport,
} from '../src/domain/report.ts';
import { emptyEntry, emptyJournal } from '../src/domain/journal.ts';

const today = '2026-12-06';
const files = {
  regular: 'NotoSans-Regular.ttf',
  bold: 'NotoSans-Bold.ttf',
  symbols: 'NotoSansSymbols2-Regular.ttf',
  cjk: 'NotoSansCJKjp-Regular.ttf',
};
const bytes = Promise.all(
  Object.entries(files).map(
    async ([key, file]) =>
      [key, await readFile(new URL(`../assets/fonts/${file}`, import.meta.url))] as const,
  ),
).then(Object.fromEntries);
const report = (text: string): DoctorReport => ({
  from: today,
  through: today,
  generatedOn: today,
  sample: true,
  included: ['Notes and context'],
  sections: [
    {
      title: 'Notes and context',
      explanation: 'Fictional selected notes.',
      blocks: [{ heading: today, paragraphs: [text] }],
    },
  ],
});
async function fonts() {
  const b = await bytes;
  return { regular: b.regular!, bold: b.bold!, fallbacks: { symbols: b.symbols!, cjk: b.cjk! } };
}

test('preflight coverage exactly matches every bundled font cmap', async () => {
  for (const [key, data] of Object.entries(await bytes)) {
    const expanded = REPORT_FONT_COVERAGE[key as keyof typeof REPORT_FONT_COVERAGE].flatMap(
      ([start, end]) => Array.from({ length: end - start + 1 }, (_, i) => start + i),
    );
    assert.deepEqual(
      expanded,
      [...fontkit.create(data).characterSet].sort((a, b) => a - b),
      key,
    );
  }
});

test('small fallback subsets retain every sampled glyph outline exactly', async () => {
  // Extraction alone cannot catch corrupt short-loca offsets: missing painted
  // glyphs still have correct ToUnicode mappings. Check actual outlines too.
  for (const key of ['symbols', 'cjk']) {
    const face = fontkit.create((await bytes)[key]!);
    const text =
      '简体中文：今天记录睡眠。繁體中文：今天記錄睡眠。日本語ひらがなカタカナがぎぐげごパピプペポ한국어기록오늘수면을기록합니다⚠♡☀✓♥♀♂□☑↑↓→↗≤≥±';
    const points = [
      ...new Set([
        ...[...text]
          .map((c) => c.codePointAt(0)!)
          .filter((point) => face.hasGlyphForCodePoint(point)),
        ...face.characterSet.filter(
          (_, i) => i % Math.max(1, Math.floor(face.characterSet.length / 180)) === 0,
        ),
      ]),
    ];
    const subset = face.createSubset();
    const pairs = points.map((point) => {
      const glyph = face.glyphForCodePoint(point);
      return { glyph, id: subset.includeGlyph(glyph) };
    });
    const data = await new Promise<Uint8Array>((resolve, reject) => {
      const chunks: Uint8Array[] = [];
      subset
        .encodeStream()
        .on('data', (chunk: Uint8Array) => chunks.push(chunk))
        .on('end', () => resolve(Buffer.concat(chunks)))
        .on('error', reject);
    });
    const embedded = fontkit.create(data);
    for (const { glyph, id } of pairs)
      assert.deepEqual(
        embedded.getGlyph(id).path.commands,
        glyph.path.commands,
        `${key} glyph ${glyph.id}`,
      );
  }
});

test('mixed script runs preserve all characters and use primary fonts whenever possible', () => {
  const text = 'Fictional café / 中文 / 日本語 / 한국어 / ⚠';
  const runs = reportTextRuns(text, true);
  assert.equal(runs.map((run) => run.text).join(''), text);
  assert.equal(runs[0]!.font, 'bold');
  assert.ok(runs.some((run) => run.font === 'cjk'));
  assert.ok(runs.some((run) => run.font === 'symbols'));
  assert.equal(checkReportText(report(text)).warning, '');
  assert.deepEqual(checkReportText(report('Café / Ελληνικά / русский')).fallbacks, []);
});

test('canonical accents and decomposed Hangul compose without mutating the report', () => {
  const input = 'e\u0301 / \u1100\u1161';
  const value = report(input);
  assert.equal(cleanReportText(input), 'é / 가');
  assert.equal(checkReportText(value).warning, '');
  assert.equal(value.sections[0]!.blocks[0]!.paragraphs[0], input);
  const lines = wrapReportText(
    'e\u0301'.repeat(8),
    { widthOfTextAtSize: (text) => [...text].length },
    10,
    3,
  );
  assert.equal(lines.join(''), 'é'.repeat(8));
});

test('unsupported text is identified by section, record, paragraph and codepoint before fonts load', async () => {
  const value = report('Fictional 🦄 note');
  const { warning } = checkReportText(value);
  assert.match(warning, /Notes and context, record 1 \(2026-12-06\), paragraph 1/);
  assert.match(warning, /U\+1F984/);
  assert.match(warning, /CSV/);
  await assert.rejects(
    createReportPdf(value, { regular: new Uint8Array(), bold: new Uint8Array() }),
    /U\+1F984/,
  );
  assert.equal(value.sections[0]!.blocks[0]!.paragraphs[0], 'Fictional 🦄 note');
});

test('direction controls, unpositioned combining marks and emoji sequences are explicitly rejected', () => {
  for (const text of [
    '\u202e',
    '\u0000',
    '♥\ufe0f',
    '👩\u200d⚕\ufe0f',
    'x\u0301',
    'مرحبا',
    'नमस्ते',
  ]) {
    assert.ok(checkReportText(report(text)).warning, JSON.stringify(text));
  }
  assert.equal(reportFontFor('\ud800'), null);
  assert.equal(checkReportText(report('line one\twith tab\r\nline two')).warning, '');
});

test('unsupported text in excluded notes does not block export or appear in its warning', () => {
  const journal = emptyJournal(today);
  journal.entries[today] = { ...emptyEntry(), flow: 'light', note: 'EXCLUDED 🦄' };
  const selected = createDoctorReport(journal, defaultReportOptions(today), today);
  assert.equal(checkReportText(selected).warning, '');
  assert.ok(!JSON.stringify(selected).includes('EXCLUDED'));
});

test('warning size is bounded across many affected records', () => {
  const value = report('🦄');
  value.sections[0]!.blocks = Array.from({ length: 30 }, (_, index) => ({
    heading: `Record ${index}`,
    paragraphs: ['🦄'],
  }));
  const { warning } = checkReportText(value);
  assert.match(warning, /25 more affected text fields/);
  assert.ok(warning.length < 1300);
});

test('CJK and symbol PDFs embed only needed fallback faces with no missing glyphs or overflow', async () => {
  const value = report('中文、かな、カナ、한국어 ⚠ ♡ / café. '.repeat(160));
  value.sections[0]!.blocks[0]!.heading = 'Fictional 日本語 한국어';
  const f = await fonts();
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const regular = await pdf.embedFont(f.regular),
    bold = await pdf.embedFont(f.bold);
  const fallbacks = {
    cjk: await pdf.embedFont(f.fallbacks.cjk),
    symbols: await pdf.embedFont(f.fallbacks.symbols),
  };
  const faces = { regular, bold, ...fallbacks };
  const layout = layoutReport(value, regular, bold, fallbacks);
  assert.ok(layout.pages.length > 1);
  for (const line of layout.pages.flat()) {
    const runs = reportTextRuns(line.text, line.bold);
    const width = runs.reduce(
      (sum, run) => sum + faces[run.font].widthOfTextAtSize(run.text, line.size),
      0,
    );
    assert.ok(width <= 516.001);
    assert.ok(line.y >= 62 && line.y <= 744);
    for (const run of runs)
      assert.ok(
        [...run.text].every((c) => faces[run.font].getCharacterSet().includes(c.codePointAt(0)!)),
      );
  }
  const result = await PDFDocument.load(await createReportPdf(value, f));
  assert.equal(result.getPageCount(), layout.pages.length);
  const latin = await PDFDocument.load(await createReportPdf(report('Fictional café only.'), f));
  const pageFonts = latin.getPage(0).node.Resources()!.lookup(PDFName.of('Font'), PDFDict);
  assert.equal(pageFonts.keys().length, 2, 'Unused fallback fonts do not inflate Latin reports');
});
