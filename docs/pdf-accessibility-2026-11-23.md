# Doctor-summary PDF structure

Preview **0.31.0 / build 38** adds logical structure to locally generated doctor summaries. Report appearance, selected records, page layout, journal format and export cancellation behavior remain unchanged.

## Implementation and scope

The PDF now declares English as its default document language and asks readers to display its existing document title. The logical tree contains one Document, one H1 report title, H2 section headings, H3 record headings and paragraphs in report order. Each visible content line has a page-local marked-content ID linked in both directions through the structure tree and parent tree. A paragraph that continues on another page remains one logical paragraph. Empty spacing creates no empty structural elements.

Repeated page headers, footers, page numbers and the decorative rule are artifacts outside the reading order. They remain visible. Headers and footers carry Pagination properties; the decorative rule carries a Layout property. Decimal page labels match the visible page numbers. Standard roles are fixed in code; journal text is never interpolated into PDF operator syntax. The existing selected-report snapshot is the only content source. Per-export font caches, page limits, unsupported-character errors and cancellation checkpoints remain in use.

This supports readers that consume PDF tags; it does not establish TalkBack/Narrator speech behavior in every viewer or full PDF/UA conformance. No PDF/UA conformance identifier is claimed. The default language describes the English report interface, not automatic language detection for personal notes. Font coverage and the long in-app preview remain separate work.

## Checks

- **349 automated tests pass**, including bidirectional page/structure references, contiguous per-page IDs, exact heading/paragraph order, marked-content boundaries, pagination/layout artifact properties, decimal page labels and a paragraph spanning at least three pages. Existing privacy/filtering, Unicode, page-limit and cancellation tests remain passing. Windows sandbox temporary-file restrictions affected the first full run's unrelated research tests; the complete rerun outside that sandbox passed with none skipped.
- Production web, Android and iOS JavaScript exports pass. This is not a new native iOS binary or physical-iPhone result.
- Poppler recognizes the output as tagged PDF 1.7, with no suspect tagging flag, forms or JavaScript. Both the **36-page standard report** and **109-page stress report** have identical extracted text and identical 72-dpi page renders against 0.30.0. Representative first/final and note pages were visually inspected.
- **PDF.js 5.6.205** consumes the actual structure and marked-content text from all **147 pages** across three fictional cases. The verifier checks every heading/paragraph against the selected source report, logical order against page content, language/title preferences, page labels and the exact repeated furniture excluded from reading order. Character comparisons normalize canonical accents and wrapping whitespace; the separate render/extraction comparison verifies preserved appearance and text against the prior output.

| Fictional case                                                                   | Pages | Logical blocks | Marked content lines | Paragraphs spanning pages | PDF bytes |
| -------------------------------------------------------------------------------- | ----: | -------------: | -------------------: | ------------------------: | --------: |
| Full-year report from 1,825 entries                                              |    36 |          1,050 |                1,061 |                         0 |    70,962 |
| Varied notes, accents, long tokens and blank lines                               |   109 |          1,783 |                3,619 |                        73 |   181,380 |
| Default exclusions with private note/sexual fields present in the source journal |     2 |             42 |                   53 |                         0 |    21,976 |

The standard PDF grows from 43,509 to 70,962 bytes; the stress PDF grows from 114,556 to 181,380 bytes. These additional bytes describe reading structure. The standard case still makes 1,393 font-measurement calls and 476 encoding calls, preserving 0.30.0's reuse of font work. Desktop profiling is not a phone speed claim.

## Native export check

The final signed x86_64 preview (`d0646f195f59e6be9da734ce823817bd3aac400252b904be30537a0cd90c7af5`) was installed on the disposable rooted **TrifelleStoreAPI36**, Android 16/API 36. The guarded harness used a newly generated fictional 1,825-entry journal with synthetic attachments and the same 366-day selection as the prior PDF tests. No native build ran during this functional check.

One complete **70,964-byte** PDF was observed in private cache after **5.659 seconds**, including ADB polling overhead. This single functional observation is not a physical-phone timing or a new head-to-head performance claim against 0.30.0. The native export passes the PDF.js check: **36 pages, 1,050 blocks and 1,061 marked lines**. It has identical extracted text and all 36 identical page renders against a desktop export of the same selected snapshot, including the November 23 prepared date.

Starting another export and promptly locking leaves no new readable file or delayed chooser during the subsequent 20-second observation. The lock-screen control is observed within **5.807 seconds** of export start, including input commands, UI Automator polling and scrolling; this is not a tap-response/frame-time measurement. Restart removes the completed temporary PDF copy. The chooser was cancelled without choosing a recipient; saving to an actual destination remains a phone check. The disposable emulator was then shut down.

## Reproduction

`pnpm check` runs the repository checks. For cross-reader QA, set `TRIFELLE_PDFJS_MODULE` to an installed QA PDF.js `legacy/build/pdf.mjs`, then run:

```powershell
node --experimental-strip-types scripts/check-report-accessibility.mjs
node scripts/verify-tagged-pdf.mjs path/to/fictional.pdf path/to/source-report.json
```

The first command generates and verifies fictional reports under ignored `artifacts/qa/pdf-accessibility/`. The second verifies a specific PDF against its selected DoctorReport snapshot, including native exports. Optional `TRIFELLE_PDF_BASELINE_MODULE` points to an isolated prior `createReportPdf` module for comparison; the old untagged output must fail the tagging verifier. PDF.js is a QA dependency supplied by the local runtime, not an added app dependency. No signing material or health records belong in Git or these public records.

The guarded native harness accepts `python scripts/native-pdf-performance.py --samples 1 --cancel` for the final functional check above. It defaults to three samples for repeated timing observations; `--samples 1` is not a benchmark comparison. Use only its disposable emulator and fictional attachment fixture, with no concurrent native builds.

The development checkout was restored from the configured Git remote into the owner's newly selected workspace after confirming the previous checkout was clean at 0.30.0. Existing ignored signing/configuration files were verified locally, and the same-project Android cache markers were reattached. The previous checkout remains intact. No real journal records were copied.

## Reference checks and remaining validation

The implementation follows W3C's techniques for [reading order](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF3.html), [headings](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF9.html), [default language](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF16.html) and [document title](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF18.html). These techniques are guidance, not a conformance certification. The [PDF Association syntax guide](https://pdfa.org/download-area/publications/Tagged-PDF-Best-Practice-Guide.pdf) explains why logical paragraphs continue across page boundaries and repeated page furniture belongs outside the reading order; Adobe's [structure-tree examples](https://opensource.adobe.com/dc-acrobat-sdk-docs/library/pdfmark/pdfmark_Examples.html) document the page/parent-tree linkage. Sources checked November 23, 2026.

[Phone checks](android-testing.md#0310-tagged-doctor-summary-pdfs) cover a compatible PDF reader with TalkBack, saving/opening, selected content and cancellation. Record the reader as well as phone/OS/app version: reader support affects the result. No new physical-phone pass is inferred from approval to continue. Consolidated app accessibility/reliability, public policy hosting, signing recovery, account verification and Play-delivered tests remain release preparation; this preview is not a 1.0 decision.
