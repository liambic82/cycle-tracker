// Cross-reader QA for fictional reports. PDF.js is a QA runtime dependency,
// not bundled in the app. Set TRIFELLE_PDFJS_MODULE to its legacy/build/pdf.mjs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PDFArray, PDFBool, PDFDict, PDFDocument, PDFName, PDFNumber } from 'pdf-lib';

export function expectedReportBlocks(report) {
  const blocks = [
    ['H1', report.sample ? 'Sample doctor summary' : 'Doctor summary'],
    ['P', `${report.from} to ${report.through}`],
    ['P', `Prepared ${report.generatedOn} | Patient-entered records`],
    [
      'P',
      report.sample
        ? 'FICTIONAL SAMPLE DATA - not a patient record.'
        : 'A summary of selected journal records for discussion. No diagnosis, predictions, or medication recommendations are included.',
    ],
    ['P', `Included: ${report.included.join('; ')}.`],
  ];
  for (const section of report.sections) {
    blocks.push(['H2', section.title], ['P', section.explanation]);
    if (!section.blocks.length) blocks.push(['P', 'No selected records in this date range.']);
    for (const block of section.blocks) {
      blocks.push(['H3', block.heading]);
      for (const paragraph of block.paragraphs) if (paragraph.trim()) blocks.push(['P', paragraph]);
    }
  }
  return blocks;
}

// Wrapping changes whitespace positions. Compare exact character order after
// canonical accent normalization; do not discard letters, digits or punctuation.
const content = (text) => text.normalize('NFC').replace(/\s/g, '');
export async function verifyTaggedPdf(bytes, report) {
  const pdf = await PDFDocument.load(bytes);
  const name = PDFName.of;
  const marked = pdf.catalog.lookupMaybe(name('MarkInfo'), PDFDict);
  assert.ok(marked?.lookup(name('Marked'), PDFBool).asBoolean(), 'PDF must be tagged');
  const root = pdf.catalog.lookup(name('StructTreeRoot'), PDFDict);
  const document = root.lookup(name('K'), PDFArray).lookup(0, PDFDict);
  assert.equal(document.lookup(name('S'), PDFName).decodeText(), 'Document');
  const children = document.lookup(name('K'), PDFArray);
  const expected = expectedReportBlocks(report);
  assert.equal(children.size(), expected.length);
  assert.ok(process.env.TRIFELLE_PDFJS_MODULE, 'Set TRIFELLE_PDFJS_MODULE to the QA PDF.js module');
  const pdfjs = await import(pathToFileURL(resolve(process.env.TRIFELLE_PDFJS_MODULE)).href);
  const reader = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: false })
    .promise;
  try {
    assert.equal((await reader.getMetadata()).info.Title, 'Trifelle - Doctor summary');
    assert.equal((await reader.getViewerPreferences()).DisplayDocTitle, true);
    assert.deepEqual(
      await reader.getPageLabels(),
      Array.from({ length: reader.numPages }, (_, i) => String(i + 1)),
    );
    const byPage = [];
    let markedLines = 0;
    for (let number = 1; number <= reader.numPages; number++) {
      const page = await reader.getPage(number);
      const extracted = await page.getTextContent({
        includeMarkedContent: true,
        disableNormalization: true,
      });
      assert.equal(extracted.lang, 'en');
      const stack = [],
        byId = new Map(),
        ids = [],
        artifacts = [];
      for (const item of extracted.items) {
        if (item.type === 'beginMarkedContent' || item.type === 'beginMarkedContentProps') {
          stack.push(item);
          if (item.id) {
            assert.ok(!byId.has(item.id), 'Marked content IDs must be unique per page');
            byId.set(item.id, { role: item.tag, text: '' });
            ids.push(item.id);
          }
        } else if (item.type === 'endMarkedContent') {
          assert.ok(stack.pop(), 'Balanced marked-content sequences');
        } else if ('str' in item) {
          const current = stack.at(-1);
          assert.ok(current || !item.str.trim(), 'All visible text has a tag or artifact marker');
          if (current?.id) byId.get(current.id).text += item.str;
          else if (current?.tag === 'Artifact') artifacts.push(item.str);
        }
      }
      assert.equal(stack.length, 0);
      const treeIds = [];
      const walk = (node, role) => {
        if (['H1', 'H2', 'H3', 'P'].includes(node.role)) role = node.role;
        if (node.type === 'content') {
          assert.equal(
            byId.get(node.id)?.role,
            role,
            'PDF.js resolves each heading/paragraph to its text',
          );
          treeIds.push(node.id);
        }
        for (const child of node.children ?? []) walk(child, role);
      };
      walk(await page.getStructTree());
      assert.deepEqual(treeIds, ids, 'Logical order matches visible report order');
      const footer = `${report.sample ? 'Fictional sample' : 'Private health information'} | ${report.from} to ${report.through}`;
      assert.equal(
        content(artifacts.join('')),
        content(`TRIFELLE / DOCTOR SUMMARY${footer}${number} / ${reader.numPages}`),
        'Only known repeated page furniture is excluded from the reading order',
      );
      byPage.push(new Map([...byId].map(([id, item]) => [Number(id.match(/_mc(\d+)$/)[1]), item])));
      markedLines += ids.length;
    }
    const pageIndexes = new Map(pdf.getPages().map((page, i) => [page.ref.toString(), i]));
    let spanningParagraphs = 0;
    for (let i = 0; i < children.size(); i++) {
      const element = children.lookup(i, PDFDict);
      const role = element.lookup(name('S'), PDFName).decodeText();
      assert.equal(role, expected[i][0]);
      const pages = new Set();
      const text = element
        .lookup(name('K'), PDFArray)
        .asArray()
        .map((ref) => {
          const item = pdf.context.lookup(ref, PDFDict);
          const page = pageIndexes.get(item.get(name('Pg')).toString());
          const mcid = item.lookup(name('MCID'), PDFNumber).asNumber();
          pages.add(page);
          const read = byPage[page].get(mcid);
          assert.equal(read?.role, role);
          return read.text;
        })
        .join('');
      assert.equal(
        content(text),
        content(expected[i][1]),
        `Complete selected content in block ${i}`,
      );
      if (role === 'P' && pages.size > 1) spanningParagraphs++;
    }
    return {
      pdfjs: pdfjs.version,
      pages: reader.numPages,
      blocks: children.size(),
      markedLines,
      spanningParagraphs,
    };
  } finally {
    await reader.destroy();
  }
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  assert.ok(process.argv[2] && process.argv[3], 'Usage: verify-tagged-pdf.mjs PDF REPORT.json');
  console.log(
    JSON.stringify(
      await verifyTaggedPdf(
        await readFile(process.argv[2]),
        JSON.parse(await readFile(process.argv[3], 'utf8')),
      ),
    ),
  );
}
