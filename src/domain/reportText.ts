import type { DoctorReport } from './report.ts';
import { REPORT_FONT_COVERAGE } from './reportFontCoverage.ts';

export type ReportFontKey = keyof typeof REPORT_FONT_COVERAGE;
export type ReportFallbackKey = Exclude<ReportFontKey, 'regular' | 'bold'>;

// Canonical composition preserves meaning and prevents accents or Hangul syllables
// from being separated by wrapping. The journal and selected snapshot stay intact.
export const cleanReportText = (text: string) =>
  text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').normalize('NFC');

export function reportTextClusters(text: string): string[] {
  const clusters: string[] = [];
  for (const character of text) {
    if (/\p{Mark}/u.test(character) && clusters.length) clusters[clusters.length - 1] += character;
    else clusters.push(character);
  }
  return clusters;
}

function covers(key: ReportFontKey, point: number): boolean {
  const ranges = REPORT_FONT_COVERAGE[key];
  let low = 0,
    high = ranges.length - 1;
  while (low <= high) {
    const mid = (low + high) >>> 1;
    const [start, end] = ranges[mid]!;
    if (point < start) high = mid - 1;
    else if (point > end) low = mid + 1;
    else return true;
  }
  return false;
}

export function reportFontFor(cluster: string, bold = false): ReportFontKey | null {
  // Presence in a font is insufficient for controls, emoji sequences, or marks
  // needing positioning. Do not quietly discard them or render misleading text.
  if (/[\p{Cc}\p{Cf}\p{Cs}\p{Mark}\p{Default_Ignorable_Code_Point}]/u.test(cluster)) return null;
  const keys: ReportFontKey[] = [bold ? 'bold' : 'regular', 'symbols', 'cjk'];
  return keys.find((key) => [...cluster].every((ch) => covers(key, ch.codePointAt(0)!))) ?? null;
}

export function reportTextRuns(text: string, bold = false) {
  const runs: { font: ReportFontKey; text: string }[] = [];
  for (const cluster of reportTextClusters(cleanReportText(text))) {
    const font = reportFontFor(cluster, bold);
    if (!font)
      throw new Error('This PDF cannot display a character or sequence in the selected text.');
    const previous = runs.at(-1);
    if (previous?.font === font) previous.text += cluster;
    else runs.push({ font, text: cluster });
  }
  return runs;
}

export type ReportTextTarget =
  | { kind: 'details' }
  | { kind: 'section'; sectionIndex: number; field: 'title' | 'explanation' }
  | { kind: 'block'; sectionIndex: number; blockIndex: number; paragraphIndex: number | null };

export type ReportTextIssue = {
  location: string;
  target: ReportTextTarget;
  characters: string[];
  moreCharacters: number;
  description: string;
};

function* reportFields(report: DoctorReport): Generator<{
  location: string;
  text: string;
  bold: boolean;
  target: ReportTextTarget;
}> {
  yield {
    location: 'Report details',
    text: [report.from, report.through, report.generatedOn, ...report.included].join(' '),
    bold: false,
    target: { kind: 'details' },
  };
  for (const [sectionIndex, section] of report.sections.entries()) {
    yield {
      location: section.title,
      text: section.title,
      bold: true,
      target: { kind: 'section', sectionIndex, field: 'title' },
    };
    yield {
      location: section.title,
      text: section.explanation,
      bold: false,
      target: { kind: 'section', sectionIndex, field: 'explanation' },
    };
    for (const [index, block] of section.blocks.entries()) {
      const heading = cleanReportText(block.heading)
        .replace(/[\p{C}]/gu, '')
        .slice(0, 70);
      const location = `${section.title}, record ${index + 1}${heading ? ` (${heading})` : ''}`;
      yield {
        location,
        text: block.heading,
        bold: true,
        target: { kind: 'block', sectionIndex, blockIndex: index, paragraphIndex: null },
      };
      for (const [paragraph, text] of block.paragraphs.entries())
        yield {
          location: `${location}, paragraph ${paragraph + 1}`,
          text,
          bold: false,
          target: { kind: 'block', sectionIndex, blockIndex: index, paragraphIndex: paragraph },
        };
    }
  }
}

export type ReportTextCheck = {
  warning: string;
  fallbacks: ReportFallbackKey[];
  issues: ReportTextIssue[];
};

// Examine only the already-filtered report. No health text is cached or logged.
// Coverage is generated from the bundled fonts and checked against them in tests.
export function checkReportText(report: DoctorReport): ReportTextCheck {
  const fallbacks = new Set<ReportFallbackKey>();
  const issues: ReportTextIssue[] = [];
  for (const field of reportFields(report)) {
    const missing = new Set<string>();
    for (const cluster of reportTextClusters(cleanReportText(field.text).replaceAll('\n', ''))) {
      const font = reportFontFor(cluster, field.bold);
      if (!font) missing.add(cluster);
      else if (font === 'cjk' || font === 'symbols') fallbacks.add(font);
    }
    if (!missing.size) continue;
    const characters = [...missing].slice(0, 5).map((cluster) => {
      const codes = [...cluster]
        .map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`)
        .join(' ');
      const visible = /[\p{C}\p{Mark}]/u.test(cluster) ? '' : `“${cluster}” `;
      return `${visible}(${codes})`;
    });
    issues.push({
      location: field.location,
      target: field.target,
      characters,
      moreCharacters: Math.max(0, missing.size - characters.length),
      description: `${field.location}: ${characters.join(', ')}${missing.size > 5 ? ', and more' : ''}.`,
    });
  }
  const displayed = issues.slice(0, 5);
  return {
    fallbacks: [...fallbacks],
    issues,
    warning: issues.length
      ? `This PDF cannot display some characters or sequences.\n${displayed.map((issue) => issue.description).join('\n')}${issues.length > displayed.length ? `\n${issues.length - displayed.length} more affected text fields.` : ''}\nChange report choices to exclude the affected section, or use CSV to keep the original text. Your journal is unchanged.`
      : '',
  };
}
