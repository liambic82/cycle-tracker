import { PDFDocument, degrees, drawLinesOfText, rgb, type PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type { DoctorReport } from './report.ts';
import {
  checkReportText,
  cleanReportText,
  reportTextClusters,
  reportTextRuns,
  type ReportFontKey,
  type ReportFallbackKey,
} from './reportText.ts';
import {
  endReportPdfTag,
  reportPdfTags,
  type ReportPdfArtifact,
  type ReportPdfRole,
} from './reportPdfTags.ts';

const WIDTH = 612,
  HEIGHT = 792,
  MARGIN = 48,
  BOTTOM = 62;
const INK = rgb(0.15, 0.16, 0.17),
  PLUM = rgb(0.34, 0.22, 0.29),
  MUTED = rgb(0.36, 0.38, 0.4);
export type PdfLine = {
  text: string;
  x: number;
  y: number;
  size: number;
  bold: boolean;
  muted?: boolean;
  tag?: number;
  artifact?: ReportPdfArtifact;
};
export type PdfLayout = { pages: PdfLine[][]; roles: ReportPdfRole[] };
const clean = cleanReportText;
type EmbeddedFallbacks = Partial<Record<ReportFallbackKey, PDFFont>>;
export type ReportFontBytes = {
  regular: Uint8Array;
  bold: Uint8Array;
  fallbacks?: Partial<Record<ReportFallbackKey, Uint8Array>>;
};

// Each cache belongs to one export, never to the journal/session. Bound both
// entry count and retained text; long, mostly unique notes must not grow it.
function textCache<T>(calculate: (text: string) => T): (text: string) => T {
  const values = new Map<string, T>();
  let characters = 0;
  return (text) => {
    const cached = values.get(text);
    if (cached !== undefined) return cached;
    const value = calculate(text);
    if (text.length > 131072) return value;
    while (values.size >= 2048 || characters + text.length > 131072) {
      const oldest = values.keys().next().value!;
      characters -= oldest.length;
      values.delete(oldest);
    }
    values.set(text, value);
    characters += text.length;
    return value;
  };
}

type TextMeasurer = Pick<PDFFont, 'widthOfTextAtSize'>;
function measuredFont(font: PDFFont, strong: boolean, fallbacks: EmbeddedFallbacks): TextMeasurer {
  // Keep whole-string shaping (ligatures/combining characters included).
  // Summing cached character or word widths can change line breaks.
  const measure = textCache((key: string) => {
    const separator = key.indexOf(':');
    const size = Number(key.slice(0, separator));
    return reportTextRuns(key.slice(separator + 1), strong).reduce((width, run) => {
      const face = run.font === 'regular' || run.font === 'bold' ? font : fallbacks[run.font];
      if (!face)
        throw new Error('A report font could not be loaded. Reopen the app and try again.');
      return width + face.widthOfTextAtSize(run.text, size);
    }, 0);
  });
  return { widthOfTextAtSize: (text, size) => measure(`${size}:${text}`) };
}

export function wrapReportText(
  text: string,
  font: TextMeasurer,
  size: number,
  width: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of clean(text).split('\n')) {
    if (!paragraph) {
      lines.push('');
      continue;
    }
    let line = '';
    // Split long words as well as prose; no text is silently clipped or truncated.
    for (const word of paragraph.split(/( +)/)) {
      if (font.widthOfTextAtSize(line + word, size) <= width) {
        line += word;
        continue;
      }
      if (line.trimEnd()) lines.push(line.trimEnd());
      line = '';
      if (!word.trim()) continue;
      for (const character of reportTextClusters(word)) {
        if (font.widthOfTextAtSize(line + character, size) > width && line) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    if (line) lines.push(line.trimEnd());
  }
  return lines;
}

function* layoutSteps(
  report: DoctorReport,
  regular: PDFFont,
  bold: PDFFont,
  fallbacks: EmbeddedFallbacks = {},
): Generator<void, PdfLayout> {
  const pages: PdfLine[][] = [];
  const roles: ReportPdfRole[] = [];
  let page: PdfLine[],
    y = 0;
  const regularMeasure = measuredFont(regular, false, fallbacks),
    boldMeasure = measuredFont(bold, true, fallbacks);
  const newPage = () => {
    if (pages.length >= 200)
      throw new Error('This PDF would be too long. Choose a shorter date range or fewer sections.');
    page = [];
    pages.push(page);
    y = HEIGHT - MARGIN;
    page.push({
      text: 'TRIFELLE / DOCTOR SUMMARY',
      x: MARGIN,
      y,
      size: 9,
      bold: true,
      muted: true,
      artifact: 'Header',
    });
    y -= 28;
  };
  const ensure = (height: number) => {
    if (y - height < BOTTOM) newPage();
  };
  const write = (
    text: string,
    size = 10,
    strong = false,
    muted = false,
    after = 6,
    role: ReportPdfRole = 'P',
  ) => {
    const lineHeight = size * 1.45;
    const lines = wrapReportText(
      text,
      strong ? boldMeasure : regularMeasure,
      size,
      WIDTH - 2 * MARGIN,
    );
    const tag = lines.some((line) => line.length > 0) ? roles.push(role) - 1 : undefined;
    for (const line of lines) {
      ensure(lineHeight);
      page!.push({ text: line, x: MARGIN, y, size, bold: strong, muted, tag });
      y -= lineHeight;
    }
    y -= after;
  };
  newPage();
  write(report.sample ? 'Sample doctor summary' : 'Doctor summary', 25, true, false, 10, 'H1');
  write(`${report.from} to ${report.through}`, 13, true);
  write(`Prepared ${report.generatedOn} | Patient-entered records`, 9, false, true, 12);
  write(
    report.sample
      ? 'FICTIONAL SAMPLE DATA - not a patient record.'
      : 'A summary of selected journal records for discussion. No diagnosis, predictions, or medication recommendations are included.',
    10,
    false,
    false,
    10,
  );
  write(`Included: ${report.included.join('; ')}.`, 9, false, true, 14);
  yield;
  for (const section of report.sections) {
    const explanationLines = wrapReportText(
      section.explanation,
      regularMeasure,
      9,
      WIDTH - 2 * MARGIN,
    ).length;
    ensure(60 + explanationLines * 13.05);
    write(section.title, 15, true, false, 5, 'H2');
    write(section.explanation, 9, false, true, 10);
    if (!section.blocks.length)
      write('No selected records in this date range.', 10, false, true, 10);
    for (const block of section.blocks) {
      const headingLines = wrapReportText(
        block.heading,
        boldMeasure,
        10,
        WIDTH - 2 * MARGIN,
      ).length;
      ensure(headingLines * 14.5 + 24);
      write(block.heading, 10, true, false, 3, 'H3');
      for (const paragraph of block.paragraphs) {
        write(paragraph);
        yield;
      }
      y -= 5;
      yield;
    }
    y -= 8;
    yield;
  }
  return { pages, roles };
}

export function layoutReport(
  report: DoctorReport,
  regular: PDFFont,
  bold: PDFFont,
  fallbacks: EmbeddedFallbacks = {},
): PdfLayout {
  const check = checkReportText(report);
  if (check.warning) throw new Error(check.warning);
  const steps = layoutSteps(report, regular, bold, fallbacks);
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

export async function createReportPdf(
  report: DoctorReport,
  fonts: ReportFontBytes,
  isActive: () => boolean = () => true,
): Promise<Uint8Array> {
  let lastPause = Date.now();
  const checkpoint = async (force = false) => {
    if (!isActive()) throw new Error('Report export cancelled.');
    if (force || Date.now() - lastPause >= 16) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      lastPause = Date.now();
      if (!isActive()) throw new Error('Report export cancelled.');
    }
  };
  await checkpoint(true);
  const check = checkReportText(report);
  if (check.warning) throw new Error(check.warning);
  await checkpoint();
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle('Trifelle - Doctor summary', { showInWindowTitleBar: true });
  pdf.setLanguage('en');
  pdf.setAuthor('');
  pdf.setSubject('Selected journal records');
  pdf.setCreator('Trifelle');
  const regular = await pdf.embedFont(fonts.regular, { subset: true });
  const bold = await pdf.embedFont(fonts.bold, { subset: true });
  const fallbacks: EmbeddedFallbacks = {};
  for (const key of check.fallbacks) {
    await checkpoint(true);
    const bytes = fonts.fallbacks?.[key];
    if (!bytes) throw new Error('A report font could not be loaded. Reopen the app and try again.');
    fallbacks[key] = await pdf.embedFont(bytes, { subset: true });
  }
  const faces: Partial<Record<ReportFontKey, PDFFont>> = { regular, bold, ...fallbacks };
  const steps = layoutSteps(report, regular, bold, fallbacks);
  let step = steps.next();
  while (!step.done) {
    await checkpoint();
    step = steps.next();
  }
  const layout = step.value;
  const tags = reportPdfTags(pdf, layout.roles);
  const encoders = new Map(
    Object.entries(faces).map(([key, font]) => [
      key,
      textCache((text: string) => font!.encodeText(text)),
    ]),
  );
  for (const [index, lines] of layout.pages.entries()) {
    await checkpoint();
    const page = pdf.addPage([WIDTH, HEIGHT]);
    const beginTag = tags.page(page);
    // Reuse page font resources and already-shaped strings. drawText's
    // convenience path creates another resource and reshapes every repeated line.
    const resources = new Map(
      Object.entries(faces).map(([key, font]) => [
        key,
        page.node.newFontDictionary(font!.name, font!.ref),
      ]),
    );
    const draw = (line: PdfLine) => {
      page.pushOperators(beginTag(line.tag, line.artifact));
      let x = line.x;
      const runs = reportTextRuns(line.text, line.bold);
      for (const [runIndex, run] of runs.entries()) {
        page.pushOperators(
          ...drawLinesOfText([encoders.get(run.font)!(run.text)], {
            x,
            y: line.y,
            size: line.size,
            font: resources.get(run.font)!,
            color: line.muted ? MUTED : line.bold ? PLUM : INK,
            rotate: degrees(0),
            xSkew: degrees(0),
            ySkew: degrees(0),
            lineHeight: 24,
          }),
        );
        if (runIndex < runs.length - 1)
          x += faces[run.font]!.widthOfTextAtSize(run.text, line.size);
      }
      page.pushOperators(endReportPdfTag());
    };
    page.pushOperators(beginTag(undefined));
    page.drawLine({
      start: { x: MARGIN, y: HEIGHT - MARGIN + 12 },
      end: { x: WIDTH - MARGIN, y: HEIGHT - MARGIN + 12 },
      color: PLUM,
      thickness: 2,
    });
    page.pushOperators(endReportPdfTag());
    for (const line of lines) {
      if (line.text) draw(line);
      await checkpoint();
    }
    const footer = `${report.sample ? 'Fictional sample' : 'Private health information'} | ${report.from} to ${report.through}`;
    draw({ text: footer, x: MARGIN, y: 34, size: 8, bold: false, muted: true, artifact: 'Footer' });
    const number = `${index + 1} / ${layout.pages.length}`;
    draw({
      text: number,
      x: WIDTH - MARGIN - regular.widthOfTextAtSize(number, 8),
      y: 34,
      size: 8,
      bold: false,
      muted: true,
      artifact: 'Footer',
    });
  }
  await checkpoint(true);
  const bytes = await pdf.save();
  await checkpoint(true);
  return bytes;
}
