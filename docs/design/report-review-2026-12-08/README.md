# Doctor-summary review proposal

**December 8, 2026 — approved by the owner.** The owner answered “Approve this layout” for the phone/desktop review, paging, persistent export and affected-text links. [Implementation and validation](../../doctor-summary-review-2026-12-08.md) track preview 0.35.0.

This directory retains the standalone design proposal and its original fictional prototype evidence. At proposal creation the app was 0.34.0; the prototype itself does not export PDFs or change journals.

## Proposed direction

Retain the existing plum palette, clover identity, serif brand, sans-serif content, light/dark appearance and main navigation. Make long selected reports easier to inspect.

1. **Phone:** a compact section list with item counts and clear disclosure controls. Sections start collapsed; opening one closes the previous one. An item is a report block, including a summary block when present, not a unique journal day or clinical event. No misleading grand total is shown.
2. **Desktop:** an adjacent section index stays available while the selected section is read. Selection is visually distinct; the content heading is a heading, not an inactive button. Resizing preserves the selected section.
3. **Long sections:** show 20 items at a time with Previous/Next controls and the displayed range. The full section count remains explicit. Pagination and collapse affect only the preview; every selected item still goes into the PDF. Use one main vertical scroll area, without a nested scrolling record list on phones.
4. **Export:** a persistent action bar above navigation keeps Export PDF within reach. It states that the PDF is readable and unencrypted. Unsupported text disables export with a visible reason. No successful-save claim appears before a real destination operation finishes.
5. **Privacy:** an Included & excluded disclosure lists categories and exclusions. It distinguishes collapse from exclusion and reminds users that names, custom labels and selected notes can contain sensitive information. Existing notes/sexual-health opt-in rules remain; the fictional sample intentionally includes notes to demonstrate review and warning states.
6. **Problems:** a concise warning names the section/date and character, with View affected note and Change report choices. Jumping opens the correct section and preview page and focuses the item. Text and a highlight identify the problem without color alone. The no-records example distinguishes an empty selection from an error and retains the existing ability to export an empty summary.

Approval scope is the **review screen** and its navigation, paging and error presentation. The existing report-choice form retains date controls, detailed privacy choices and filtering rules. The prototype uses an abbreviated dialog to demonstrate changing sections; it does not propose replacing that form. Turning off Notes and context uses a separately generated report filtered by the existing domain logic, including notes inside other sections. Sample-source records are never edited.

## Review

Open `index.html` locally, or run `node scripts/serve-report-review-proposal.mjs` from the repository root and visit `http://127.0.0.1:4184/`. The loopback server exposes only the explicit design-resource allowlist. Dark mode, Large text and Ready / Needs attention / No records are prototype controls outside the app screen. Export and main-navigation buttons explain their prototype boundary; no PDF, health record or vault is created or changed.

- [Phone overview](phone.png)
- [Expanded section](phone-expanded.png)
- [Desktop index and report](desktop.png)
- [Dark warning state](warning.png)
- [Jump to the affected note](warning-note.png)
- [320-pixel enlarged-text view](large-text.png)

![Phone overview](phone.png)

![Desktop review](desktop.png)

## Evidence and limits

The fixture uses `demoJournal` plus explicitly fictional daily entries, passed through the existing `createDoctorReport` filter. It covers December 7, 2025 through December 6, 2026 and includes a 364-item flow section. The warning example adds one fictional unsupported-character note. The zero-record example is a presentation fixture, not an inspection of a real journal.

`scripts/report-review-proposal-qa.cjs` passes **25 browser checks** across 320-pixel enlarged light text, 390-pixel light/dark and 1365-pixel desktop views. Checks cover horizontal bounds, one outer scroll owner, reachable export controls, 48-pixel in-app button heights, paging/counts, a warning jump to a later preview page, section-choice recovery, no-records behavior, keyboard activation and resize retention. All six screenshots were inspected. The prototype makes only GET requests to its loopback server. Results remain under ignored `artifacts/qa/report-review-proposal/`.

These are prototype checks, not app implementation, native TalkBack, Android font scaling, folding, performance or phone validation. No production app build or domain/storage test rerun is needed for this design-only change. Existing 0.33.0 / 0.34.0 phone results remain pending unless explicitly reported by the owner.

Rebuild data with `node --experimental-strip-types scripts/build-report-review-proposal.mjs`, then format the generated JavaScript. Start the preview server, set `TRIFELLE_PLAYWRIGHT_MODULE` to the QA Playwright install if needed, and run `node scripts/report-review-proposal-qa.cjs` to recapture and verify.

## Acceptance after approval

- Derive review state from the same selected `DoctorReport` snapshot used by the PDF. Collapse, paging and resizing must never change selection or suppress a required warning. Clamp page positions when a regenerated report contains fewer items.
- Derive counts and issue locations from data. Support every report section and multiple issues; do not hard-code the sample section order, warning count, date or unicorn character.
- Preserve every report-choice control, privacy default, current filtering rule, page limit, cancellation safeguard and export-cache cleanup. Regenerate a complete snapshot when selections change.
- Preserve coherent system Back, focus and native navigation behavior. A warning jump must reach the exact item with an accessible announcement. Lock/navigation during generation must prevent a delayed share sheet.
- Verify approved palettes/backgrounds, narrow width, system text sizing, keyboard navigation and phone folding. Keep export above navigation and safe areas without covering records or controls.
- Validate real-app large-report rendering and cancellation, then build a versioned Android preview. Consolidate actual reminder, restore, biometric, wearable and PDF phone results separately. Play delivery still depends on account preparation.
