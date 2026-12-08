# Doctor-summary review — December 8, 2026

**Preview 0.35.0 / build 43 / journal format 12 unchanged.** The owner explicitly approved the [concrete phone and desktop proposal](design/report-review-2026-12-08/README.md), including collapsed sections, paging, persistent export and affected-text navigation.

## Implemented behavior

- Phone sections show report-item counts and start collapsed. Opening one closes the previous section. An item can be a summary block; counts do not claim to be journal days or clinical events.
- Wide computer views show a section index beside the report. The web index stays available while reading; smaller windows and larger system text use the single-column presentation. Selection and page survive resizing.
- Only 20 items in the selected section are rendered at once. Previous/Next controls show the displayed range and the full item count. The PDF always receives the entire selected snapshot, including items never opened in the preview.
- Export PDF occupies a dedicated row above navigation and safe-area padding. It states that the output is readable and unencrypted. Empty selections remain exportable. No successful-save claim is made before a real export handoff.
- Included & excluded shows the actual report categories, sexual-health choices and attachment exclusion. Existing date limits, privacy defaults, filtering and PDF limits are retained. Names, custom labels and selected notes can contain sensitive information.
- Character checks return structured locations for every affected field. Previous/Next issue and View affected text reach the correct section/page/item, highlight it and move accessible focus. Warnings are checked across the entire snapshot, including collapsed sections and unviewed pages. Excluding content regenerates the snapshot and its warnings without editing the journal.
- Android system Back returns from review to report choices, then to Your data. Returning to choices or leaving/locking during generation invalidates that export. Navigation remains usable while generating; stale work cannot later open a share sheet. Startup export-cache cleanup is preserved.

## Verification

The 390-test domain/storage suite and TypeScript checks pass. Production JavaScript exports pass for web, Android and iOS. These exports do not establish native iOS operation.

The production-app browser harness passes **35 checks** using fresh contexts and encrypted fictional fixtures with a full year of notes. They cover 320-pixel enlarged text, phone light/dark, desktop, folding-style resizing, exact issue jumps, privacy regeneration, empty selections, keyboard disclosure/paging focus, export errors/retry and cancellation on choices/navigation/lock. PDF.js checks the complete 55-page report, including all 1,612 tagged content blocks and 1,625 marked lines. Existing palettes and representative approved backgrounds pass another **27 checks**. The existing **13 multilingual browser checks** and **72 app-wide accessibility screen states** pass, with zero browser page errors. Evidence remains ignored under `artifacts/qa/report-review/` and the existing accessibility/character QA folders.

The final signed preview builds pass package, permission, backup/privacy, signing and 16 KiB alignment checks. On the guarded Android 16/API 36 AOSP emulator, the retained x86_64 APK passes four focused scenarios: opening a full-year report with export above navigation, retaining preview page 2 after resizing, Android Back from review to choices to Your data, and reachable export/section controls at 1.5 system font scale. Native screenshots were inspected and display/font overrides restored. Android PDF sharing, cancellation observed beyond measured generation time and startup export-cache removal also pass. PDF.js verifies all 1,050 tagged blocks and 1,061 marked lines in the complete 36-page native export. Exact artifacts, environment interruptions and measurement limits are recorded in [validation](validation.md). None of this is a physical-phone or Play-delivered test result.

The verified `trifelle-preview-0.35.0-arm64-v8a.apk` is retained under `artifacts/android/` and copied to the owner's configured testing folder with matching destination SHA-256. Preview 0.35.0 uses the existing signing identity so testers can update the installed preview.

## Repeating the checks

`scripts/report-review-ui-qa.mjs` exercises the served production web export. Set `TRIFELLE_QA_URL` and, when using shared development tools, `TRIFELLE_PLAYWRIGHT_MODULE` and `TRIFELLE_PDFJS_MODULE`. Run with Node's `--experimental-strip-types`; `TRIFELLE_REVIEW_PALETTES=1` selects the separate palette/background matrix. The script creates its own encrypted fictional browser fixtures.

`scripts/report-review-native-qa.py` uses the existing `native-journal-qa.py` disposable-AVD and fixture guards, plus an exact installed/retained APK checksum comparison. It checks navigation, paging after resizing and enlarged system text, restoring emulator overrides afterward. `scripts/native-pdf-performance.py --samples 1 --cancel` checks native PDF sharing, cancellation and startup cache removal; run timing checks without concurrent builds. Both require the previously generated fictional native fixtures and must never be redirected to a tester's phone.

## Focused phone checks

Back up before updating the existing preview; do not uninstall it.

1. Open **Your data → Create doctor summary**, choose a long range and preview. Expand sections, move through a section with more than 20 items and confirm the counts/ranges make sense. Export and check the PDF's last records as well as its beginning.
2. Include a fictional test note with an unsupported emoji, if convenient. Confirm export is disabled, View affected text reaches that note, and another affected field can be selected. Turn Notes off and preview again; the warning and excluded notes should disappear.
3. Check the chosen palette/background, dark mode, enlarged system text and Flip5 folding/rotation. Export must stay reachable without covering records or the main tabs. With TalkBack, check section expansion, paging and issue-jump announcements.
4. Use Android Back from review and report choices. Start a long export, then change choices, navigate away or lock. No delayed share sheet should open. A cancelled destination operation must not claim a saved copy.
5. Reopen the journal after the update and confirm ordinary saving, existing reminders and encrypted backup still work. Record device, Android version, app version and the PDF reader used.

Physical Pixel 7 / Galaxy Z Flip5 results remain pending. The prior Play bundle and account/business preparations are separate from this preview; this milestone is not a 1.0 or publication decision.
