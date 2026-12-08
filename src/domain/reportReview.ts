import type { DoctorReport } from './report.ts';
import type { ReportTextTarget } from './reportText.ts';

export const REPORT_PREVIEW_PAGE_SIZE = 20;

// This is a view of an already-filtered snapshot, never a new export selection.
export function reportPreviewPage(report: DoctorReport, sectionIndex: number, requestedPage = 0) {
  const section = report.sections[sectionIndex];
  if (!section) return null;
  const count = section.blocks.length;
  const pages = Math.max(1, Math.ceil(count / REPORT_PREVIEW_PAGE_SIZE));
  const page = Math.max(
    0,
    Math.min(pages - 1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 0),
  );
  const start = page * REPORT_PREVIEW_PAGE_SIZE;
  return {
    section,
    count,
    pages,
    page,
    start,
    end: Math.min(start + REPORT_PREVIEW_PAGE_SIZE, count),
    blocks: section.blocks.slice(start, start + REPORT_PREVIEW_PAGE_SIZE),
  };
}

export function reportIssuePage(report: DoctorReport, target: ReportTextTarget) {
  if (target.kind === 'details') return null;
  const section = report.sections[target.sectionIndex];
  if (!section || (target.kind === 'block' && !section.blocks[target.blockIndex])) return null;
  return {
    sectionIndex: target.sectionIndex,
    page: target.kind === 'block' ? Math.floor(target.blockIndex / REPORT_PREVIEW_PAGE_SIZE) : 0,
    blockIndex: target.kind === 'block' ? target.blockIndex : null,
  };
}
