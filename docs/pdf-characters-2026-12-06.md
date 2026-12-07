# Broader PDF character support

**0.34.0 / build 42**, journal format **12** unchanged. The owner authorized character coverage and actionable unsupported-text checks while Clover tests 0.33.0. That phone test remains pending; no physical-device result is inferred.

## Behavior

Doctor summaries retain their existing layout and primary Noto Sans faces. Offline fallback fonts add Chinese characters, Japanese kana, Korean Hangul and additional monochrome symbols. Font selection is applied to both measurements and painting, including mixed text in headings, paragraphs and wrapped lines. All runs in a visible line share its existing accessibility tag. Only required fallback assets are loaded for an export; generated PDFs embed used glyphs, not the full 22 MB fallback assets.

The preview checks the selected report before export and shows unsupported characters/sequences with the section, record, paragraph and Unicode values. Export is disabled until report choices exclude the affected text or the original entry is edited. The error identifies up to five affected text fields and five sequences per field, with additional counts. Excluded content never enters the check. Export repeats the check before embedding fonts, so direct callers cannot bypass it. No report text is sent to a service, logged or retained in a cross-export cache.

Rendering composes canonically equivalent accents and Hangul (NFC); original journal and CSV text stay unchanged. Cancellation, page limits, filtering, private export-cache handling and tagged reading order remain in place. This is not a redesign of the long in-app report preview.

## Coverage limits

This is broader coverage, not every Unicode character or app-language localization. Emoji sequences, variation selectors, directional/control characters, remaining combining marks requiring positioning and unsupported scripts still stop export. Examples include Arabic and Devanagari; correctly rendering these requires additional shaping and direction support. The app identifies the affected text rather than substituting a box or dropping it. CSV remains the original-text alternative.

The CJK face uses Japanese default Han forms; regional language selection is not inferred from health text. Fallback text uses regular weight in headings as well as body; heading size/color and primary bold text remain. PDF language metadata still describes the English report interface. [Font provenance, licenses, hashes and reproduction](../assets/fonts/README.md).

## Verification

- `pnpm check`: **384 tests pass**. New cases cover exact cmap/preflight parity, mixed runs, canonical composition, excluded-note privacy, bounded location messages, unsupported shaping/control sequences, failure before font loading, multi-page bounds, unused fallback omission and actual subset outlines.
- A visual check exposed blank characters despite successful text extraction. The pinned font subsetter truncated odd glyph offsets. The prepared TrueType fonts now align glyph records without changing contours or cmaps. The regression compares sampled embedded outlines with their original outlines, including Chinese, kana, Hangul and symbols. Both complete OFL notices and copyright metadata are retained in the bundled font files.
- Production web, Android and iOS JavaScript exports pass. These are not a new native iOS binary or physical-device validation.
- PDF.js 5.6.205 verifies all selected content, headings, reading order, page labels and artifact exclusions across **150 pages**: 36-page standard, 109-page stress and five-page multilingual reports. The mixed paragraph continues across pages as one logical paragraph.
- MuPDF independently confirms original-versus-new text across all 145 standard/stress pages after canonical normalization. Poppler renders all 36 standard pages identically. Of 109 stress pages, 35 render identically; the remaining 74 differ only at the composed accent's position (5–25 pixels per page at 72 dpi). Pagination and extracted content remain equal. All five multilingual pages were inspected in MuPDF, with the first page also inspected in Poppler; characters, symbols, headings and page boundaries are legible.
- **13 production-browser checks pass** at 320-pixel light, 390-pixel dark and 1280-pixel desktop widths: warning location, disabled export, report-choice recovery, excluded-note export, mixed-script download and enlarged warning text. The six downloaded PDFs were inspected with MuPDF for included/excluded text. Browser checks do not establish TalkBack behavior or Android sharing.

Reproduce with `node scripts/build-report-font-coverage.mjs --check`, `pnpm check`, and `node --experimental-strip-types scripts/check-report-characters.mjs` with `TRIFELLE_PDFJS_MODULE` pointing to the QA PDF.js module. The character script compares with the fixed 0.33.0 source revision. `scripts/report-characters-ui-qa.cjs` uses fresh sample-data browser contexts; configure `TRIFELLE_PLAYWRIGHT_MODULE` and optionally `TRIFELLE_QA_URL`. Fictional PDFs, page images and results remain in ignored `artifacts/qa/pdf-characters/`.

## Focused phone checks

The signed ARM64 testing APK is `artifacts/android/trifelle-preview-0.34.0-arm64-v8a.apk`, **72,889,632 bytes**, SHA-256 `0f199fd847e60d125f8f69c60a1f48eedf851208f04c186a3f251102345858e7`. The existing preview certificate is unchanged (`6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`). The package audit passes version/code, permissions, screenshot allowance, backup exclusions, 18 native ARM64 libraries and 16 KB alignment. Every packaged report font matches its source SHA-256; both fallback files include the complete OFL license text. The configured testing copy has the same APK checksum. The retained local artifact remains available. No new native emulator export or physical-phone run is claimed for this version.

Back up before updating without uninstalling. Existing format-12 backups remain compatible with 0.33.0 and 0.34.0.

1. In sample data, enter `Fictional café / 中文 / 日本語 / 한국어 / ⚠ ♡ ☀ ✓` in a daily note. Include Notes and context in a doctor summary; save/open the PDF and verify those characters are visible. Repeat with connectivity off to verify the bundled fonts.
2. Try a fictional note containing `🦄`. Expect a preview warning naming the date/record and `U+1F984`, with export disabled. Exclude Notes and context; export should work without that note. Confirm the original note is unchanged.
3. Export an ordinary report and a long selected range. Check page boundaries and text. Use a compatible PDF reader with TalkBack and record the reader, phone/OS and app version separately.
4. Start a long export and lock or leave the screen. Confirm no delayed share sheet appears. Restart and confirm existing journal entries and reminders remain intact.

Clover can finish the planned 0.33.0 reminder checks first; this milestone does not substitute for alert delivery testing. Actual Play installation, business/account preparation and public policy hosting remain separate. No 1.0 or public-release decision is included.
