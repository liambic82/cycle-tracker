# Validation record

## Approved calendar, daily flow and history — December 9, 2026

**0.36.0 / build 45** implements the owner's approved proposal. [Scope, artifacts and phone checklist](calendar-feedback-2026-12-09.md).

- `pnpm check`: TypeScript, generated-policy verification and **396 automated tests** pass, including per-day flow retention, encryption/reopen, atomic conflicts and range boundaries. Final typecheck also passes. Generated build/tool directories are excluded from TypeScript source discovery after an initial stalled invocation.
- Final production web export and disposable real-browser checks pass at 320/390/1365 pixels, with light/dark visual review, current-day startup, select/details navigation, archive/year/date lookup, unknown future counts, bounded scrolling, newest-first chart pairing, long-range paging, cancellation and complete decrypted save comparison. A simulated month/year rollover updates the month choices and Today action; browsing and fresh unlock do not rewrite encrypted bytes.
- The existing 0.35.1 installation upgrades on the stabilized API 36 AOSP emulator with an identical encrypted vault and pointer. Native per-day flow save retains all 365 prior entries, 54 medical records and complete attachment/medication contents, adding exactly five expected entries. Clean lock/reopen, Android Back, archive/details navigation, older-column horizontal scrolling, 200% text and flow-modal cancellation pass with inspected screenshots. No Trifelle crash or ANR appears in final logs; the emulator was restored to normal text and stopped.
- Signed x86_64 and ARM64 preview APKs pass artifact/privacy/signature checks and contain the same compiled JavaScript. The ARM64 copy in the configured testing folder has the same verified SHA-256 as the retained local build. No store build/upload or new iOS binary was made.

Android startup and enlarged-text lock-screen driver retries are documented in the review. Results use fictional records; Clover's latest feedback is not a new phone-validation pass. Physical Pixel/Flip5, TalkBack, folding, hardware biometric and reminder-delivery checks remain separate.

## Android reboot recovery — December 9, 2026

The unchanged **0.35.1 / build 44** preview passes the previously incomplete end-to-end reboot check on a dedicated API 36 AOSP emulator. The isolated QA emulator was updated to 37.3.10 and configured with NVIDIA host graphics, VirtIO console, persistent userdata and no Quick Boot. Failed attempts and the final configuration are recorded in the [reboot report](android-reboot-2026-12-09.md).

- Two consecutive reboots complete in **17.44 and 19.80 seconds** to the verified ready state in the same host process, with changed Android boot IDs and no ANR/fatal crash. All expected native alarm epochs reappear before app launch.
- Exact encrypted file/pointer and opt-ins survive both reboots. Normal reopen, unlock and comparisons retain all **365 daily entries, 54 medical records, attachment bytes, medication/Unicode content and saved alert state**, with no duplicate alarm registrations.
- Actual notification delivery occurs before reopening the app, **106.187 seconds after the requested time**. Tapping requires the passphrase and opens Alerts; private notes are absent, and the other two future occurrences remain queued.
- Turning all reminders off clears the queue and device opt-ins, retains the records and allows normal emulator shutdown. QA script syntax, output-path guard and formatting checks pass.

This closes the bounded emulator reboot gap; it does not establish physical Pixel/Flip5 behavior, overnight Doze, hardware biometrics or delivery before first credential unlock. The existing APKs are unchanged. No new app build, store build or Play upload was made, and no new physical-device result was supplied.

## Android upgrades and reminder reliability — December 8, 2026

**0.35.1 / build 44 / journal format 12 unchanged.** Installed testing reproduced and fixed stale reminder times after a running Android app changes time zones. A synchronous local native module refreshes the Hermes clock cache before unlock/planning and on foreground return. [Detailed evidence, reproducible checks and phone checklist](android-upgrade-reminders-2026-12-08.md).

- `pnpm check` passes **393 tests**, TypeScript and generated privacy-page checks. New cases cover multiple dates across both DST transitions, clock rollback with snooze/completion, and service reconstruction after lost OS alarms. Production JavaScript exports pass for web, Android and iOS; native iOS is not established.
- Dedicated API 36 x86_64 preview installs **0.32.0 → 0.35.0 → 0.35.1** preserve exact encrypted files at installation, all 365 daily entries/54 medical records, a PDF attachment, medication and Unicode notes. Alert migration retains opt-ins/dispositions and replaces obsolete IDs. Multi-day edit, independent snooze/completion, pause/resume and cold reopen pass.
- Same-process New York/Los Angeles/Kiritimati changes produce correct native epochs and date-line cycle-day display after unlock. Permission revoke/grant clears/rebuilds the native queue while retaining choices.
- After process termination without force-stop, a real custom notification arrives about 94 seconds after its requested time, within Android's observed inexact window. Tapping requires unlock and opens Alerts; private notes remain absent. Wrong-passphrase restore preserves the prior journal/choices; successful restore retains records/attachments/definitions and resets delivery/details. Turn-all-off and deletion remove the remaining native occurrences.
- Reboot re-registration of both exact OS alarm epochs is observed before app reopening. A System UI ANR and subsequent emulator-process exit prevent a clean end-to-end reboot result in this December 8 run. The [December 9 follow-up](android-reboot-2026-12-09.md) subsequently completes that check; the original limit remains explicit in the detailed report.

Both final preview APKs pass package/signature/privacy, ZIP and ELF 16 KiB alignment checks. ARM64: **72,938,240 bytes**, SHA-256 `6bca904e5a3bb584c740c85d6c08abab97024c97fd917fdd0ea162054a971c2b`; x86_64: **73,498,015 bytes**, SHA-256 `02ae8591d131a599c741babb39683826ed632cdc79166e5ccfeec18bda9563cf`. The detailed functional run precedes a final correction to the backup minimum-version wording; the final APK's native libraries are byte-identical and its in-place update, complete record retention and visible corrected wording pass. [Artifact provenance](android-upgrade-reminders-2026-12-08.md#results) separates these runs. Physical-phone delivery, OEM battery behavior, hardware biometrics and native iOS remain separate. Clover's 0.35.0 feedback is pending. No new store build or Play upload is included.

The final ARM64 APK was copied to the locally configured testing folder and the destination SHA-256 matched. The retained APK, fictional fixtures, captures, logs and checksums remain ignored under `artifacts/`; no records, build outputs, personal destination path or signing credentials enter Git.

## Doctor-summary review — December 8, 2026

**0.35.0 / build 43 / journal format 12 unchanged.** The owner explicitly approved the concrete phone/desktop proposal before implementation. [Implemented behavior and focused phone checks](doctor-summary-review-2026-12-08.md). The review now has collapsible phone sections, a computer index, 20-item pages, a persistent export row and links to every affected text field. Preview paging never changes the complete selected export snapshot.

- `pnpm check` passes **390 tests** with TypeScript and generated privacy-page checks. Final TypeScript and production JavaScript exports pass for web, Android and iOS; native iOS is not established.
- The production-app browser harness passes **35 checks** across narrow/enlarged text, light/dark phone and desktop presentations. It covers complete preview paging, exact later-page issue jumps, selection exclusions, empty reports, resize retention, keyboard focus/expanded state, export errors/retry and cancellation on choices, navigation or locking.
- **27 palette/background checks**, the existing **13 multilingual browser checks** and **72 app-wide accessibility screen states** pass, with zero browser page errors. Representative phone, desktop, error, dark and enlarged-text screenshots were inspected. Browser semantics do not establish native TalkBack speech behavior.
- PDF.js verifies the complete **55-page** exported fictional report: **1,612 tagged content blocks and 1,625 marked lines**, including all 365 notes even where preview pages were never opened. The PDF renderer, bundled fonts, filtering defaults, encryption and journal format are unchanged.

Both signed preview APKs pass package/version/code, permission allowlist, screenshot allowance, disabled backup/cleartext, native ELF and ZIP 16 KiB alignment checks. Their signing certificate matches the existing preview certificate, SHA-256 `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

| Retained APK                            |      Bytes | SHA-256                                                            |
| --------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.35.0-arm64-v8a.apk` | 72,904,848 | `9dc705ef1cd4f0f60ee3381d527e269df523062a0d0eae0ecc08cde4bc9e4caf` |
| `trifelle-preview-0.35.0-x86_64.apk`    | 73,464,626 | `61acd7cedd5c1a93521ea3743ff73b08eb495d29b35013c6b495299915f824dc` |

The exact retained x86_64 APK passes **four focused native scenarios** on the guarded Android 16/API 36 AOSP emulator with the fictional large-journal/attachment fixture: full-year review with export above navigation, page-2 retention after changing 1080×1920 to 1080×1440, Android Back through review/choices/Your data, and section/export reachability at 1.5 system font scale. Representative native captures were inspected; display/font overrides were restored. This is a simulated resize, not a physical Flip5 fold result.

An initial concurrent-build test stopped at an Android System UI ANR before journal unlock. A subsequent cold boot stayed offline; a retry using the AVD's normal 4-core/4-GB allocation with Vulkan disabled booted, and its boot-time System UI dialog was dismissed with Wait. The complete subsequent app checks passed. These interruptions are retained in the local logs and are not counted as app test passes or diagnoses of an app defect.

The native export opens Android's share sheet without choosing a recipient. PDF.js verifies every selected block in the **36-page, 70,930-byte** Android-generated PDF: **1,050 tagged blocks and 1,061 marked lines**. The completed run observed file readiness in **32.298 seconds**, including emulator/adb polling; this is one host observation, not a physical-device performance claim. Locking during a second export leaves no new readable file or delayed share sheet during an additional **37.298-second** observation, longer than measured generation. Restarting removes the earlier readable export from the app cache. The cancellation harness now derives its observation window from the actual generation time instead of assuming 20 seconds is sufficient. An intervening Windows adb process failure (`0xC000012D`) was retained as an interrupted run; the complete retry supplies the results above.

The ARM64 APK was copied to the owner's locally configured testing folder without overwriting another file, and the destination SHA-256 matches the retained build. Cloud synchronization is not established by this file-copy check. No keys or records were copied. Evidence uses fictional fixtures only and remains ignored under `artifacts/qa/report-review/`, `artifacts/qa/pdf-performance/0.35.0/` and the corresponding build/check logs. Physical Pixel 7/Galaxy Z Flip5, native TalkBack speech and Play-delivered results remain separate. No store submission, new iOS binary or 1.0 decision occurred.

## Development folder relocation

The checkout, its package store, private signing configuration and retained artifacts now reside on the owner's secondary development drive. Both dedicated Android build folders were relocated and their source markers updated. Old locations redirect through compatibility junctions. Local paths are ignored configuration; [setup and migration instructions](windows-development.md) describe the portable helper behavior.

- Full source/destination SHA-256 comparison passed for 174,493 files across the checkout and two native build folders before source removal. Existing artifact directories already on the secondary drive were consolidated under the checkout.
- Git integrity passed; retained 0.33.0 and 0.34.0 preview APKs, the 0.32.1 store bundle and the existing 0.34.0 tester handoff retained their expected hashes. Signing material was included in the full-file comparison; both original signing certificate fingerprints and DPAPI credential access were verified.
- A frozen dependency install using the relocated project store, all 384 tests/type checks, the production web export and offline Android Gradle configuration check passed. PowerShell helper parsing and Windows PowerShell local-path loading passed. The app and proposal previews returned HTTP 200, rendered at phone width and had zero browser page errors.
- The owner subsequently authorized shared tools and all other local Codex projects to move. Source/destination SHA-256 comparisons passed for another **238,502 files / 15,635,161,769 bytes** across 12 shared-resource/archive folders. SDK/user state, Gradle/Maven/package caches, the cached Codex runtime, Worthward release/signing files and old checkout copies now reside on the secondary drive. Older checkout copies were preserved as archives rather than merged into active projects. The runtime's retained original was verified and removed after its existing processes finished.
- All six registered local projects and five Git worktrees resolve physically to the secondary drive. Existing project entries and old tool paths work through compatibility junctions. Windows-managed application installations remain in their installed locations. Machine-local environment settings and checksum manifests are retained outside Git.
- SDK tools, relocated Node/Python, both projects' Gradle wrappers, all 384 Trifelle tests/type checks and offline Android Gradle configuration passed. Frozen installs refreshed dependency metadata for the checkout and both native caches; old generated CMake directories were archived for regeneration. The local pnpm store override now uses `pnpm_config_store_dir`, as required by the installed pnpm 11 CLI.
- This is development-environment validation. App version 0.34.0 and journal format 12 were unchanged; no new APK or physical-device validation was claimed. The doctor-summary layout proposal was awaiting approval at that point; its subsequent approval and implementation are recorded above.

## Doctor-summary review design proposal — December 8, 2026

The [standalone proposal](design/report-review-2026-12-08/README.md) passes **25 browser interaction/layout checks** across narrow/enlarged light, phone light/dark and desktop views. Six fictional-state screenshots were inspected. This was design evidence only: no app source, version, native implementation or phone results changed in that step. The owner subsequently approved the layout; implementation evidence is recorded above.

## PDF character support — December 6, 2026

**0.34.0 / code 42 / journal format 12 unchanged.** `pnpm check` passes **384 tests**, production JavaScript exports pass for web/Android/iOS, and **13 browser checks** pass at narrow light, dark and desktop widths. PDF.js verifies 150 fictional pages; MuPDF verifies text and Poppler/MuPDF renders were inspected. Regression tests catch invisible subset glyphs by comparing actual outlines. [Detailed scope, method, character limits and pending phone checks](pdf-characters-2026-12-06.md). This is not a physical-device or native iOS result.

The signed ARM64 preview is **72,889,632 bytes**, SHA-256 `0f199fd847e60d125f8f69c60a1f48eedf851208f04c186a3f251102345858e7`. Package/signature/permission/16 KB alignment checks pass; all four fonts match their bundled source files and complete fallback licenses are present. The configured testing-folder copy has the same checksum. No 0.34.0 native emulator or physical-phone export is claimed. Browser evidence uses fictional sample records only.

## Multiple reminder days and clearer setup — December 6, 2026

**0.33.0 / code 41 / journal format 12.** [Behavior, migration and phone checklist](reminder-days-2026-12-06.md). `pnpm check` passes **375 tests**, including encrypted version-11 backup migration, multi-day backup restore and preserved reminder IDs/dispositions. Production web, Android and iOS JavaScript exports pass. The updated browser harness passes **22 checks** at 320-pixel light, 390-pixel dark and 1280-pixel desktop sizes, covering comma-separated days, day 1/interval errors, mode-switch date retention, visible date arithmetic, save/reopen, independent checkbox semantics, named fields, no horizontal overflow and enlarged text. Representative phone screenshots were inspected. This does not establish native TalkBack or phone delivery.

The signed ARM64 testing APK builds successfully, verifies against the existing preview certificate, and passes the artifact audit for package/version, screenshot allowance, permission allowlist, backup exclusions, native ELF and ZIP alignment. It is retained at `artifacts/android/trifelle-preview-0.33.0-arm64-v8a.apk`: **60,921,860 bytes**, SHA-256 **`88fe5a079fe84ca4678031a1d5acf6cc7bc5f8e61be8df560fb00b3a54862625`**. It was copied to the locally configured testing folder and its destination SHA-256 matched. No keys or records were included. Logs, browser captures and audit output remain ignored under `artifacts/` (`qa/alerts-033/` for UI/artifact checks).

Formatting passes with the Windows checkout's `--end-of-line auto` override; changed files use the normal formatter. No native emulator/device installation or delivery run is claimed for 0.33.0. Actual Pixel/Samsung reminder delivery and the focused update/restore check remain pending. The previously verified 0.32.1 store AAB and Play handoff retain their historical identity; rebuild/reverify a store candidate before submitting 0.33.0. Back up before updating and do not downgrade after saving format-12 data.

## Local split APK installation and release handoff — December 4, 2026

The unchanged 0.32.1/code 40 AAB passes device-specific split installation over the current universal APK on Android 8/API 26 and Android 15/API 35 with 16 KB pages and fallback off. All four installed APK hashes per target match generated artifacts; signatures/alignment, retained journal UI, encrypted export, cold reopen, export cleanup and secure window checks pass. Portable comparison confirms complete journal equality before/after/export on both targets. [Detailed evidence and limitations](play-split-installation-2026-12-04.md). Script syntax/format and current public-site packaging/parity/link checks pass. No domain changes or fresh 369-test claim; no physical-device or actual Play delivery result is inferred.

Read-only Console inspection confirms the account is still personal, Worthward is in production, Trifelle is absent and the trader deadline is February 1, 2027. [Submission handoff](play-submission-handoff.md) records pending organization verification, policy hosting, signing recovery, declarations/terms and actual Play tests. No account settings or release track were changed.

## Android runtime compatibility — December 4, 2026

The current **0.32.1 / build 40** store package passes bounded checks on **Android 8/API 26** and **Android 15/API 35 with 16,384-byte pages**, using disposable x86_64 emulators and fictional records. Both create/save/lock/reopen a baseline 0.32.0 journal, retain it through the update to 0.32.1, export encrypted backups, clear temporary exports at startup, deliver a discreet test notification after process termination without force-stop, and reopen the note after an OS reboot. The production window retains `FLAG_SECURE`; Health Connect availability is handled without a crash on both versions. The complete baseline, updated and exported journals compare equal using the portable reader. The 16 KB run disables compatibility fallback.

[Method, exact artifact hashes, environment interruptions and limits](android-compatibility-2026-12-04.md). The native test drivers, portable comparison and guarded Windows scheduling helper are retained as repeatable development tools. Python syntax, executed Node comparisons, the PowerShell helper, changed-file formatting and the local production build/artifact checks pass. No app/domain/storage source changes were made, so the earlier domain suite was not rerun and no new preview APK/version is introduced. The existing ARM64 0.32.1 handoff remains current.

The current upload AAB, local store APK and AAB-generated universal APK pass identity/version, privacy/permissions, native ELF/ZIP alignment, signature and bundle checks, with the original upload certificate. They remain local and ignored by Git. These results do not establish physical ARM64 16 KB behavior, OEM battery policies, biometrics, TalkBack, real wearable import, actual Play-signed split installation or a general phone pass. No Play upload or 1.0 decision occurred.

## Logo home shortcut — December 4, 2026

**Subsequent owner result:** “The logo shortcut works.” Record this as the reported shortcut pass only. Device/OS and the remaining accessibility, draft-protection and Alerts-delivery checks were not supplied with that result. The automated evidence below describes the original handoff.

Preview **0.32.1 / build 40** adds an accessible **Go to Calendar** action to the upper-left clover/name on phone and desktop layouts. It closes the active top-level section or Calendar subview and returns to Calendar, or scrolls an already-open Calendar to the top. It preserves the selected date and month/year view. Other branding remains static during authentication/loading/privacy covers. No journal, storage or reminder behavior changed.

TypeScript and the production web build pass. **18 focused browser checks** pass at 320/light, 390/dark and 1280/light widths, with zero runtime errors: touch/keyboard return from History, Medications, Your data and Alerts; returning a scrolled Calendar to the top; and daily/Alerts modal focus and draft retention. The control has a minimum 48×48 target and an accessible name. Representative phone/desktop screenshots were inspected. This patch does not claim a new physical-phone, native touch or TalkBack pass; [phone checks](android-testing.md#0321-logo-home-shortcut) cover those. The existing domain suite was not rerun for this navigation-only change.

The signed ARM64 preview build passes package/version, release permission/privacy, compiled backup-rule, ELF 16 KiB and ZIP-alignment checks. Its certificate matches the existing preview identity. `trifelle-preview-0.32.1-arm64-v8a.apk` is **60,917,740 bytes**, SHA-256 `2b90d2557c05215b9713d183c4909d0f672cfde09fd8d29dcd9c02d7cb995905`. The build copy is retained and the configured testing-folder copy has the same SHA-256; cloud synchronization is not established. Store artifacts and native iOS binaries were not rebuilt for this patch; the last verified store artifacts remain 0.32.0 below. No Play upload or public release occurred.

## Unified Alerts — December 4, 2026

Preview **0.32.0 / build 39** implements the approved Alerts destination and independent period heads-up, missing-log check-in, experimental fertile-window and custom cycle-day options alongside medication/care controls. Alerts use the existing local notification queue; new types start off. [Method and limitations](alerts-method-2026-12-04.md) · [Phone checks](android-testing.md#0320-alerts). Format 11 migrates older journals; new backups require 0.32.0+. The encryption envelope, signing identities and package IDs are unchanged.

**369 automated tests pass**, including 20 new domain/service tests. TypeScript, privacy generation and changed-file formatting pass. The production-browser harness passes 19 screen/layout checks at 320/light, 390/dark and 1280/light widths, including enlarged text and named/checked controls. Draft preservation, history/timing/privacy saves, custom period/treatment plans and navigation were exercised. Representative browser and native screenshots were inspected. These checks do not establish physical screen-reader speech behavior.

On the disposable **Android 16/API 36** AOSP emulator, the final x86_64 preview (`93aa105e50cc39db24ce4378d8ef667c6f3cefc130f9e90af9c83d9607b07134`) enabled all four new types through the UI. Persisted native notification IDs matched the expected fictional dates, merged times and renewal notice. Generic queued content excluded the custom title and private notes. Explicit detail opt-in sent the custom title, still excluding notes. An actual custom occurrence was delivered after the app process was killed without Android force-stop; its identifier was observed in the notification service. Tapping required passphrase unlock and then opened Alerts. Individual opt-out and Turn off all reminders removed pending notifications and device opt-ins. The QA harness was corrected for the emulator's uppercase permission button, the intentionally removed opt-in key, and an already-expanded settings section; these were harness assumptions, not app failures.

Recorded-start corrections, snoozes/dismissals, permission denial/failure and restore defaults are covered by automated domain/service checks; this run does not claim all of them were exercised on hardware. Actual Pixel/Flip5 delivery, OEM battery/reboot/time-zone behavior, biometrics and restore/update regression remain phone checks. No clinical accuracy, ovulation confirmation, new iOS binary, Play delivery or public release is claimed. Public policy/support content was updated locally and still requires hosting.

The final production web, Android and iOS JavaScript exports pass; the 19 browser checks were repeated against the final export. Android preview/store builds and bundletool validation pass. Initial concurrent builds exhausted resources, and a reduced-heap export was stopped after excessive runtime; completed reruns with bounded workers provide the results reported here. No tests were skipped.

| Artifact                                          |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.32.0-arm64-v8a.apk`           | 60,917,532 | `67f15c0f9cb16763d6ee5555a7c2889d2a51f212d063b16ab3c6c906b4f8fa87` |
| `trifelle-preview-0.32.0-x86_64.apk`              | 61,477,310 | `93aa105e50cc39db24ce4378d8ef667c6f3cefc130f9e90af9c83d9607b07134` |
| `trifelle-0.32.0-upload.aab`                      | 61,371,603 | `7b6787dc033c4f7557d6f4ef6f7c7b12212797357e6cf7378e47b5cff054d8d5` |
| `trifelle-0.32.0-store-local-test.apk`            | 78,845,750 | `5d81df0e0e3487a8b86f8a59cfabf5735fd834ef5ab73ef5403a42eef276450d` |
| `trifelle-0.32.0-upload-bundletool-universal.apk` | 78,925,055 | `d7b17aeebac7f510d19fdf5907fdb3ca062f1e0d2630da5f891ef33ecae3bc14` |

All five final artifacts pass package/version, permission/privacy and ELF 16 KiB alignment audits. APKs pass ZIP alignment and compiled backup exclusions. Signatures match the existing preview/upload certificates; bundletool validates the AAB and generates the universal APK. Local checks do not establish Play installation or physical 16 KiB runtime compatibility. The ARM64 preview is retained locally and copied to the configured testing folder with matching destination SHA-256; cloud synchronization is not established. No Play upload was performed.

## Tagged PDF structure — November 23, 2026

Preview **0.31.0 / build 38** adds logical headings/paragraphs, per-page marked-content references, a parent tree, language/title preferences and artifacts for repeated page furniture. Paragraphs continue across page breaks in one logical element. [Implementation and evidence](pdf-accessibility-2026-11-23.md). Report selection, appearance, journal/envelope formats, permissions and prediction behavior are unchanged.

**349 automated tests pass**, including complete bidirectional structure references and multi-page paragraphs, alongside the existing privacy/Unicode/cancellation/page-limit tests. The complete run outside the Windows sandbox passed after temporary-file restrictions affected unrelated research tests in the first attempt. TypeScript, production web/Android/iOS JavaScript exports and changed-file formatting pass. No native iOS binary or physical-phone pass is claimed.

The 36-page standard and 109-page stress reports have identical extracted text and identical page renders against 0.30.0; representative pages were inspected. **PDF.js 5.6.205** verifies all logical blocks and marked lines on **147 pages** across standard, stress and filtered-content cases, including 73 paragraphs spanning pages. The old untagged files fail the verifier as expected. Default English language and title display are set; this does not establish automatic note-language detection, actual screen-reader speech behavior or full PDF/UA conformance.

The final x86_64 release preview exports the fictional full-year report on the Android 16/API 36 disposable emulator in **5.659 seconds** to a complete **70,964-byte** cached file, including polling overhead. This is one functional observation, not a repeated benchmark. The native PDF passes the second-reader check; native text and all 36 page renders match the desktop export of the identical selected snapshot. Lock cancellation leaves no new PDF/delayed chooser, and startup removes the completed temporary copy. No recipient was selected. Current emulator observations are not a new controlled comparison with 0.30.0 or a physical-device speed guarantee.

| Artifact                                          |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.31.0-arm64-v8a.apk`           | 60,869,492 | `2a09ef495f5d1eed687c5a565632758f1b92de1b9c4bf40980f12b0603269eb7` |
| `trifelle-preview-0.31.0-x86_64.apk`              | 61,429,270 | `d0646f195f59e6be9da734ce823817bd3aac400252b904be30537a0cd90c7af5` |
| `trifelle-0.31.0-upload.aab`                      | 61,351,307 | `3ae8267521f3460698dc261ead039ba30bb116686d7f2deba478c84ef107363e` |
| `trifelle-0.31.0-store-local-test.apk`            | 78,797,714 | `308a68b71b4830c681346ae8f1e564a6b0a202d9fe0fb279f3c7a19f74489778` |
| `trifelle-0.31.0-upload-bundletool-universal.apk` | 78,892,287 | `10045f8a733af801e4d873bc1dda85828aed9d3d72554442f78e54debc6d4b55` |

All five artifacts pass identity/version, release permission/privacy and ELF 16 KiB alignment checks. APKs pass ZIP alignment and compiled backup exclusions. Signatures match the unchanged preview/upload certificates; bundletool validates the AAB and generates the universal APK. These are local artifact checks, not Play delivery or physical 16 KiB runtime validation.

The ARM64 preview was copied to the locally configured testing folder and its destination SHA-256 matches the retained build. Cloud-drive synchronization is not established. [Phone checks](android-testing.md#0310-tagged-doctor-summary-pdfs) cover actual saving/opening, TalkBack with a compatible reader, selected content and cancellation, alongside the outstanding app reliability/accessibility checks. The long report preview and broader font coverage remain follow-up work. Nothing was uploaded to Play or publicly released; this remains a development preview.

## PDF generation performance — November 4, 2026

Preview **0.30.0 / build 37** reuses per-export font work and page font resources, and checks cancellation while yielding between layout/drawing chunks. Locking or leaving the report screen stops an unfinished export before sharing. Report filtering, appearance, journal/envelope formats, permissions and prediction behavior are unchanged. [Implementation and measured comparison](pdf-performance-2026-11-04.md).

`pnpm check` passes **347 tests**, including cancellation before font work, timer-driven cancellation during layout and the page limit rejecting incomplete output. The complete rerun outside the Windows sandbox resolved unrelated temporary-directory rename restrictions; none were skipped. TypeScript, production web/Android/iOS JavaScript exports, changed-file formatting and Python harness syntax checks pass. No native iOS binary was rebuilt.

The fixed fictional **36-page** report and **109-page** note/Unicode stress report retain identical extracted text and identical rendered pages against 0.29.0 at 72 dpi. Representative pages were visually inspected. On the disposable Android 16/API 36 emulator, three full-year export observations improve from **8.181 / 7.624 / 7.509 seconds** to **5.380 / 5.404 / 5.276 seconds**: about **29% lower median**, including ADB polling overhead. Native files are about **27% smaller**. Native page/text comparisons differ only in the automatic Prepared date across midnight. Locking after a fourth export starts produces no new readable file or delayed chooser during 20 seconds of observation. Startup removes the completed export copies. No recipient was chosen and no physical-phone timing is claimed.

| Artifact                                          |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.30.0-arm64-v8a.apk`           | 60,866,876 | `a1138dee7de2193874165aab17b990bc589d11384eae0aa9c51ad72891bd903f` |
| `trifelle-preview-0.30.0-x86_64.apk`              | 61,426,654 | `f3b4caf558d55d1a180ab63307006ec2578d432bfbb64bc902cadfe30d3c9b4e` |
| `trifelle-0.30.0-upload.aab`                      | 61,350,351 | `3ef110b4c2d7ca1537a1f5ae5eb521a5ce7704e0e60024dd2196488ba42e043f` |
| `trifelle-0.30.0-store-local-test.apk`            | 78,795,106 | `084d7ab8ff3b335d5dd9ce789fd1e66e77ead02e64e0e642714bb6d77a1bae04` |
| `trifelle-0.30.0-upload-bundletool-universal.apk` | 78,875,903 | `5a9732842b9d47dd3d912e4de4c494bf3ab45368f90a7422dbf10165d4355823` |

All five artifacts pass identity/version, release permission/privacy and ELF 16 KiB alignment checks. APKs pass ZIP alignment and compiled backup exclusions. Their signatures match the unchanged preview/upload certificates, and the AAB validates and generates its universal APK. These local store checks do not establish Play delivery or a physical 16 KiB runtime pass.

The verified ARM64 preview is copied to the locally configured testing folder with a matching destination SHA-256, retaining its build copy. Cloud-drive synchronization is not established. [Phone checks](android-testing.md#0300-faster-doctor-summary-pdfs) cover actual saving/opening, selected content, long-report timing and cancellation, alongside the outstanding reliability/accessibility checks. The long report preview, broader font coverage and tagged PDF accessibility remain follow-up work. No Play upload, public release or 1.0 decision is included.

## Native large-journal performance and recovery — November 2, 2026

Preview **0.29.0 / build 36** moves Android whole-journal encryption and integrity hashing to background native work, keeps the established envelope/cryptographic parameters, and avoids redundant selected-date and clean-lock writes. An export-screen cancellation guard prevents a completed asynchronous backup from opening a share sheet after that screen unmounts. The [native review](native-journal-performance-2026-11-02.md) records methods, measured-candidate provenance, before/after timings and remaining limits. No appearance or prediction changes are included.

Final `pnpm check` passes **344 tests**. Six Java helper vectors agree exactly with Node/OpenSSL and the portable cipher, including Unicode and a 4,000,000-byte plaintext; size bounds and temporary-key cleanup pass. TypeScript, production web/Android/iOS JavaScript exports, changed-file formatting and Python QA-script syntax checks pass. The existing browser recovery integration also passes with no page errors. No native iOS rebuild is claimed.

The Android 16 / API 36 disposable AVD uses fictional journals with **365, 3,650 and 4,900 entries**, plus **1,825 entries and three 384 KiB PDF attachments**. All four initial-candidate save/reopen comparisons preserve the entire expected journal, including attachment hashes. Near-limit final save commit observation improves from **10.631 to 2.110 seconds**; unlock UI upper-bound median improves from **8.194 to 5.425 seconds**. UI measurements include adb/UI Automator overhead and are not physical-phone or frame-time claims. The review distinguishes the initial measured APK from the final export-cancellation rebuild.

Native recovery passes directory write denial/visible retry, a process kill after **3,309,568** candidate bytes but before commit, orphan candidate cleanup, seeded postcommit restore cleanup across restart, actual UI deletion with interrupted cleanup, and damaged-active-file handling without silently using older records. On the **final x86_64 APK**, a failed lock retains the open unsaved journal; a retry after restoring write access saves the edit before closing and survives restart.

The final APK also repeats the 4,900-entry performance/integrity check: unlock median **5.335 seconds**, final save commit observed **2.118 seconds**, full equality after reopen, and no rewrite on opening the selected day or locking a saved journal. Builds had finished before this repeat.

Also on the final APK: the actual exported **7,660,777-byte backup** decrypts to the complete attachment fixture; the **320,821-byte CSV** is an exact match; the **59,953-byte / 36-page / 366-day PDF** loads and matches the desktop-generated report's page count and dimensions. This PDF check is structural, not a new tagged-PDF or full visual-accessibility review. Both private export-cache directories disappear on cold restart. Actual system-picker restore rejects a wrong passphrase without changing the old journal/photo sentinel, then restores all records/attachment bytes with the correct passphrase and preserves them after another restart. Share sheets are cancelled without choosing a recipient.

Full-year PDF generation remains a performance follow-up: **18.355 seconds** to file readiness in this emulator run, with a concurrent native build. Its long preview also takes substantial scrolling. This is a successful functional export, not a claim that PDF generation is fast; no report layout changes were made.

| Final artifact                                    |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.29.0-arm64-v8a.apk`           | 60,863,244 | `fa184acc1b7deb06f41f0e3ebfdcfcd2f30105e6bb8bb729fb9fb06af90d8772` |
| `trifelle-preview-0.29.0-x86_64.apk`              | 61,423,022 | `232467e97bdce2bd5b325e7f659088163823c8b537c9b2d0cff8fe3b4dbcd860` |
| `trifelle-0.29.0-upload.aab`                      | 61,348,407 | `4006e785cd6dc6e87a155c818c32a428903314f542ea741eee203146add3e62d` |
| `trifelle-0.29.0-store-local-test.apk`            | 78,791,474 | `1a528da402503885b0f53b2c4368057f0d52937e2313c320d14f24f2b46ff1f9` |
| `trifelle-0.29.0-upload-bundletool-universal.apk` | 78,875,903 | `868dd0b6d532ef4293d4607f7a83e9d8953da6672141aec3e1341bb58e4fc304` |

All five final artifacts pass version/identity, release privacy/permission and ELF 16 KiB alignment checks. APKs pass ZIP alignment and compiled backup-exclusion checks. Signatures verify with the unchanged preview/upload certificates; the final AAB validates and generates its universal APK. The ARM64 testing copy in the locally configured folder has the same verified SHA-256 as the retained build; cloud-drive synchronization is not established. Final app source is unchanged by the subsequent formatting pass. Artifacts, fictional records, local destination and credentials remain outside Git. Nothing is uploaded to Play.

Next: [physical-phone checks](android-testing.md#0290-native-large-journal-saves-and-recovery), including current-build biometrics, real keyboard/background behavior, accessibility and existing reminder/Health Connect tests. Real full-storage/power-loss behavior, OEM restrictions, true 16 KiB runtime and Play delivery remain separate. Public policy hosting, upload-key recovery and account preparation remain release work; this is not 1.0 or a public release.

## App accessibility pass — November 2, 2026

Preview **0.28.0 / build 35** adds screen/form heading semantics and context focus, names the daily/privacy dialogs, describes daily action summaries, enlarges shared controls, constrains long labels and respects reduced motion for the daily transition. The [review](accessibility-review-2026-11-02.md) records the reproduced 0.27.2 focus/dialog/overflow failures and exact repair scope. It preserves the approved appearance and changes no journal format, storage, encryption, permissions or prediction behavior.

TypeScript, production web/Android/iOS JavaScript exports and formatting checks pass. The existing named contrast test passes all defined palette pairs across nine light/dark palettes. `scripts/accessibility-ui-qa.cjs` passes **72 checks over 24 screens at 320/390/1280 pixels**, without page errors, including form focus, named fields, typing focus retention, modal containment and enlarged CSS text stress. CSS doubling is distinct from Android font scaling; Your data's long overview is excluded from the doubling stress. Selected narrow forms, dark appearance and desktop appearance were visually inspected. These checks do not simulate TalkBack speech or certify all background combinations. No domain/storage code changed, so the prior 340-test suite result is not counted as a new run.

| Artifact                                          |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.28.0-arm64-v8a.apk`           | 60,857,200 | `24c35367ad1f37f1f441e266e1c17757daee5b67b84b1db7da8b21c0f5065e91` |
| `trifelle-preview-0.28.0-x86_64.apk`              | 61,416,974 | `e85dce578295a6cfc0b3ca9e669b6ad8fe626af182dc4eca4052e48f84aca574` |
| `trifelle-0.28.0-upload.aab`                      | 61,344,671 | `fb7f5019d393cf6483282a86d4d72e7f07c6fbc52133af5788f46ce2f069ad7c` |
| `trifelle-0.28.0-store-local-test.apk`            | 78,785,422 | `9850034f9b98c019e121364a0b2511b2019b3ad4ce860e1fbfb5980c5393642f` |
| `trifelle-0.28.0-upload-bundletool-universal.apk` | 78,875,903 | `cda89d431d35467548af8aeb33d36176a21ac43518bfb16cb0822f1019ccd9be` |

All five artifacts pass identity/version/code, release permission/privacy and 16 KiB ELF alignment checks; the APKs also pass ZIP alignment and compiled backup exclusions. All signatures verify against the unchanged preview/upload certificates. Bundletool generates the universal APK successfully. The ARM64 testing copy in the locally configured handoff folder matches the retained build's SHA-256; cloud-drive synchronization is not verified. The local **0.28.0 AAB** supersedes 0.27.2 as the prepared candidate. Store screenshot protection remains configured and preview screenshots remain enabled. The approved store artwork keeps its 0.27.1 capture provenance. Nothing was uploaded or published.

The signed x86_64 update installs over 0.27.2 on the **Android 16 / API 36 emulator**. At **360 dp / 200% system text**, fictional-sample checks pass for native observation text entry, scrolling to the observation/sleep Save controls, Cancel, symptom-rating return and opening/cancelling a medication schedule. The native tab geometry audit passes two-row full-label containment, minimum 48 dp targets, order and selected state. Restoring **432 dp / 100% text** returns to one row and passes the audit. Native form captures were visually inspected. This is bounded emulator evidence, not TalkBack speech, a phone keyboard test or saved-journal/backup comparison. See the [review](accessibility-review-2026-11-02.md) for scope and harness corrections.

Physical-phone TalkBack, folding/rotation, keyboard ergonomics, current-build reminder/biometric/Health Connect validation, true 16 KiB runtime and Play delivery remain open. No new native iOS binary, Play upload, 1.0 decision or public release is claimed. Follow the [0.28.0 phone checklist](android-testing.md#0280-accessible-forms-and-controls).

## Enlarged-text navigation — November 2, 2026

Preview **0.27.2 / build 34** fixes the observed bottom-tab wrapping within the existing approved appearance. The row uses the measured available width and Android font scale to reserve room for complete labels, reflowing to two rows when needed (one column at extremely narrow widths). Normal text retains four columns, the desktop sidebar is unchanged, and no font-size cap, truncation or label abbreviation is introduced. Journal format, encryption, predictions, identifiers and signing identities are unchanged.

`pnpm typecheck` and production web/Android/iOS JavaScript exports pass. No domain/storage code changed; the prior **340/340** suite result belongs to 0.27.1 and is not counted as a new run. The fresh Chrome sample-data check passes all four routes, keyboard activation, one selected tab, full single-line labels and targets of at least 48 CSS pixels at **320, 360, 432, 800, 1280, 280 and back to 432** pixels, with no page errors. Narrow 280-pixel layout forms two rows; returning to 432 restores one. The desktop sidebar and 280/320-pixel calendar screens were visually inspected. Browser width changes do not establish Android font scaling or text-only browser zoom support.

The pre-fix **0.27.1** emulator capture reproduces Medications splitting before its final letter at **360 dp / 130% text**. `scripts/audit-navigation-layout.py` fails that capture for a wrapped label and passes the repaired capture, including full-label containment, minimum 48 dp targets, row order, non-overlap and one selected tab. `scripts/navigation-layout-qa.cjs` provides the browser route/geometry check; temporary screenshots, fictional XML and results stay in ignored `artifacts/`.

The **Android 16 / API 36 x86_64 emulator** passes all four destinations at **480 dpi / 130% text (360 dp), 480 dpi / 200% (360 dp), 540 dpi / 200% (320 dp), and back to 400 dpi / 100% (432 dp)**. Each route exposes the intended page heading and selected tab; the native geometry audit passes for every route. Enlarged settings use two rows, and returning to normal settings restores one. Native normal-size, enlarged Calendar/Medications and narrow History screens were visually inspected. One scripted attempt reached the sample journal before rendering finished; retrying with an explicit readiness wait passed. These are navigation checks, not a complete audit of every screen at 200% text.

The existing fictional journal reopens after a signed **0.27.1 → 0.27.2** update without clearing storage. The retained cycle summary is present, and the calendar bounds audit passes all **17 visible October dates** (1–17) at normal text; the broader 31-day/picker checks remain the separate 0.27.1 evidence below. This is not a new backup round-trip or full-record comparison.

| Artifact                                          |      Bytes | SHA-256                                                            |
| ------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.27.2-arm64-v8a.apk`           | 60,853,956 | `1881961245248f58daca675794869768554de2b7f7d746373bcd9a1d665fc5ef` |
| `trifelle-preview-0.27.2-x86_64.apk`              | 61,413,734 | `801c9e274b6b5f43a4a03c796531c4edcaa0d2a536ca8f3601fb4bdd37b1042b` |
| `trifelle-0.27.2-upload.aab`                      | 61,343,174 | `ebe06f05f9e87eddb40620fc3684c11203679412b0d7b1f959a0a7735ec41083` |
| `trifelle-0.27.2-store-local-test.apk`            | 78,782,178 | `c46a92b57d506445df51d72117fc83cb25ba0a85324a8219ca318cbc9f4bd93c` |
| `trifelle-0.27.2-upload-bundletool-universal.apk` | 78,859,519 | `a67d85ba4606ea143d982cf6d470211903b0dbab6fb29022d875e60d40fbcfad` |

All five artifacts pass package/version/code, privacy/permission and 16 KiB ELF alignment checks; the APKs also pass ZIP alignment and compiled backup-exclusion checks. The AAB signature and all APK signatures verify against the established upload/preview identities. Bundletool successfully generated the universal APK; it has not been installed through Play. Store screenshot protection remains configured, preview screenshots remain enabled. The ARM64 preview was copied to the locally configured testing folder with a matching destination SHA-256; the original remains under `artifacts/`. Cloud-drive synchronization is not verified. The refreshed **0.27.2 AAB** includes both layout fixes and supersedes 0.27.0 as the local candidate. The approved 0.27.1 store artwork remains unchanged and retains its original capture provenance. Nothing was uploaded or published.

Physical Pixel/Flip5 validation, TalkBack, actual folding, biometrics, reminders, Health Connect, true 16 KiB runtime and Play delivery remain separate open checks. No new native iOS binary or public release is claimed. Use the [focused phone checklist](android-testing.md#0272-enlarged-text-navigation).

## Approved Android artwork and calendar correction — October 31, 2026

The owner approved **A · Clover & cream**, including its feature composition, six captions and ordering. The [finished pack](design/play-store-2026-10-31/android/README.md) uses real native captures of **0.27.1 / build 33** on a disposable AOSP Android 16 / API 36 x86_64 emulator with 42 fictional entries. Production privacy settings remain unchanged; the existing preview screenshot allowance supplies the captures. No tester records were read and nothing was uploaded to Play.

Native inspection reproduced a 0.27.0 calendar defect: seven fractional percentage cells wrapped after six columns, putting October 3 under Sunday. Month, annual mini-calendars and the period picker now use explicit seven-cell weeks. Dates, storage and journal format are unchanged. `pnpm check` passes **340/340** tests, including TypeScript; production web/Android/iOS JavaScript exports pass. The isolated Chrome check verifies all October weekday positions at **320/390/1280** widths, the period picker, and six screen captures without page errors.

The Android preview updates from 0.27.0 and reopens its fictional journal. Native UI bounds verify all 31 October dates at **400 and 420 dpi**, and the period picker at 400 dpi. **480 dpi / 130% system text** preserves weekday positions and week wrapping across two scroll positions, including October 31. The annual overview was visually checked around January/February and September/October, and selecting October opens that month. The repeatable read-only `scripts/audit-calendar-layout.py` checks UI Automator dumps; those fictional dumps and temporary screenshots stay in ignored `artifacts/`. This is bounded emulator evidence, not TalkBack, rotation/folding, biometrics, Health Connect, reminders or a physical-phone pass.

**Remaining visual observation:** at 480 dpi / 130% text (360 dp width), the bottom **Medications** label breaks before its final letter. The tab remains usable; no calendar date is lost. Keep this pre-existing navigation-text issue in the next accessibility polish pass and phone checks; this record does not claim complete large-text validation.

All seven finished artwork files pass their required dimensions, RGB/no-alpha, size below 8 MiB, output/source hash checks and alt text of at most 140 characters. All six source captures and final feature/sequence were visually inspected. The gallery loads all six images, supports its keyboard control and has no horizontal overflow or page errors at **320/736/1280** widths. The pack includes the approved 512-pixel icon and listing/approval/provenance/checksum records. Historical browser proposals remain separate.

| Preview artifact                        |      Bytes | SHA-256                                                            |
| --------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.27.1-arm64-v8a.apk` | 60,855,512 | `b2de228b02a7d7f930834b455eb3700d021e777f5154974597922cd1979acb58` |
| `trifelle-preview-0.27.1-x86_64.apk`    | 61,415,290 | `e2cc3817feac169aad41838ad86eb15a8e8949ac77f780df94507645aaf0e23f` |

Both APKs pass package/version/code, release-permission, backup-exclusion, preview-screenshot and 16 KiB ELF/ZIP alignment audits. The ARM64 APK signature has the unchanged preview certificate, was copied to the locally configured testing folder and matches the source SHA-256. Cloud-drive sync was not verified. The previous **0.27.0 store AAB does not contain this patch** and must be rebuilt/audited before upload. No native iOS rebuild, store delivery, 1.0 decision or new physical-device pass is claimed. Follow the [0.27.1 phone checklist](android-testing.md#0271-calendar-weekday-alignment).

## Play presentation proposals — October 31, 2026

Historical evidence before the subsequent A approval above: two [review-only directions](design/play-store-2026-10-31/README.md) supply a feature graphic and six portrait compositions each, reusing approved Trifelle vectors. The six source captures come from the production 0.27.0 mobile web interface in an isolated Chrome context with fictional records. No application source/configuration changes or Android capture pass are implied.

All **14** individual assets pass the intended dimensions (1024 × 500 or 1080 × 1920), RGB/no-alpha, size below 8 MiB and alt text at most 140 characters. Source hashes match the capture provenance. Actual captures and composed feature graphics/boards/sequence were visually inspected. The review gallery passes both directions, image decoding, keyboard switching and no horizontal overflow at **320/736/1280** widths with no page errors. Source/render scripts are repeatable; temporary QA evidence stays under ignored `artifacts/`. Formatting and Git whitespace checks pass. No new app tests, native builds, device validation, Play upload or publication are claimed; design approval and checked Android replacement captures remain required.

## Browser storage migration — October 31, 2026

Preview **0.27.0 / build 32** passes **340/340** tests and production web/Android/iOS JavaScript exports. The [review](browser-storage-migration-2026-10-31.md) records the protocol, 19 storage tests, five driver tests and bounded evidence. Both isolated Chrome suites pass without page errors: migration/failure/retry, another editor's lease, denied/missing storage, save failure and actual reload warning, backup repair, transaction abort, restore/deletion recovery and damaged-marker handling.

The 5,879,667-byte fictional journal rejected by 0.26.0's browser backend now works. A 7,892,605-byte, 4,900-entry fictional journal restores, saves, reloads, unlocks and exports through the real app; the exported backup decrypts with all entries present. This is Chrome/Windows evidence, not a phone, Safari/Firefox, real disk-exhaustion or eviction test. Recovery screens remain usable at 320/390/1280 widths and doubled browser CSS text. Evidence stays under ignored `artifacts/qa/0.27.0/`.

Both native release builds pass. All **194** app/config/source/asset files match both build caches. Final artifact audits pass version/package identity, release permissions, backup exclusions, screenshot configuration and 16 KiB ELF/ZIP alignment. Bundletool validates the AAB and generates an audited universal APK. APK/AAB signatures pass with unchanged preview/upload certificate identities. These are local packaging checks, not Play installation or real-device runtime results.

| Artifact                                                                  |      Bytes | SHA-256                                                            |
| ------------------------------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `artifacts/android/trifelle-preview-0.27.0-arm64-v8a.apk`                 | 60,853,400 | `344cc5eaf95ef6cc43790d478c452f429ccb7a273ec1c7cdf1bcaff67017e903` |
| `artifacts/android-store/trifelle-0.27.0-upload.aab`                      | 61,342,679 | `76576add48f52254a7e995aa772a381317d4f1da081a34ecd7b2cb9c44a87d2d` |
| `artifacts/android-store/trifelle-0.27.0-store-local-test.apk`            | 78,781,630 | `cf7d87fba8dbb78b95b194392dc1406fd84d176a0b0b71e2778d21a2280c5348` |
| `artifacts/android-store/trifelle-0.27.0-upload-bundletool-universal.apk` | 78,859,519 | `e81875be9e0e51719c1b6cc079ff0fb14dc8d2801a08774e6d963799e2bcaa5d` |

The versioned testing APK was copied to the owner's locally configured testing folder and its destination SHA-256 verified; cloud sync was not verified. No Play upload, policy publication, native iOS rebuild or new phone pass occurred. See the [current update checklist](android-testing.md#0270-browser-storage-and-native-regression).

## Interrupted recovery and large histories — October 30–31, 2026

Preview **0.26.0 / build 31**: `pnpm check` passes **316/316** tests; production web/Android/iOS JavaScript exports pass. The [review](journal-recovery-performance-2026-10-30.md) records the recovery protocol, save queue, repeatable fictional benchmark and actual Chrome storage-quota finding. No new physical-device result is recorded.

Isolated Chrome integration passes: wrong passphrase and rejected restore preserve the prior journal and convenience slots; post-commit photo cleanup failure persists a recovery intent across reload; retry removes it and reopens the replacement; deletion failures before/after commit follow the same safety rules; a second tab cannot discard an active intent; a confirmed restore repairs a malformed marker. Five years of fictional records (1,825 daily entries) reopen, jump to earlier calendar years and render History without page errors. The 5,879,667-byte ten-year backup exceeds this Chrome local-storage quota and fails without replacing the old journal. Node round-trips up to 7,892,605 encrypted bytes and 36-page fictional PDFs pass separately.

Recovery screenshots were inspected at widths 320, 390 (dark) and 1280; controls remain reachable with 200% CSS text on the narrow browser viewport, without horizontal page overflow. This is not Android font scaling or TalkBack validation. The existing unsaved-reload warning, retry, privacy-cover and backup/restore browser regression also passes. Evidence remains in ignored `artifacts/qa/0.26.0/` and `artifacts/performance/`. The earlier 0.25 cleanup limitation below is addressed by this resumable protocol, without claiming cross-service atomicity.

Both native release builds pass. All **191** app/config/source/asset files match their build caches. Final package/version, release permissions, backup rules, screenshot configuration, signatures and 16 KiB ELF/ZIP alignment audits pass; bundletool validates the AAB and produces a verified universal APK. Preview and upload certificate identities are unchanged. Final ignored artifacts:

| Artifact                                                                  |      Bytes | SHA-256                                                            |
| ------------------------------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `artifacts/android/trifelle-preview-0.26.0-arm64-v8a.apk`                 | 60,853,928 | `886b3531abe0b3021bd352af90ca6ae91368a7592ff13d0698c13539f2277a46` |
| `artifacts/android-store/trifelle-0.26.0-upload.aab`                      | 61,342,465 | `96bc6a3b8b3987c7fa25685e2f6c09817324cc202280df059b3211759843cff9` |
| `artifacts/android-store/trifelle-0.26.0-store-local-test.apk`            | 78,782,146 | `7291c59795e2da7e63af268ba1daf5edd7bba8140b8a04379c4f895e2c2f0509` |
| `artifacts/android-store/trifelle-0.26.0-upload-bundletool-universal.apk` | 78,859,519 | `8fac182c03cc3045b02201e0a08b6fcbd7725ed9f341d6021fc4c45a9531d5a6` |

No Play upload, public policy publication, native iOS rebuild or new phone-validation pass occurred. See the [0.26.0 phone checklist](android-testing.md#0260-interrupted-recovery-and-large-histories).

## Accessibility and recovery — October 30, 2026

Preview **0.25.0 / build 30** implements the owner's approved reliability/accessibility milestone. The [review](accessibility-recovery-review-2026-10-30.md) records reproduced defects and remaining limits. The Android restore path preserves occupied files when metadata reads fail, the browser warns on navigation with unsaved changes, and covered content is excluded from accessibility/keyboard interaction. Buttons/headings/date selection expose their state; large-text privacy controls wrap. Journal format **10**, encryption, identifiers, signing identities, approved themes and predictions remain unchanged.

- `pnpm check`: **278/278 tests passed**, no skips, including three new restore regression tests. Before the repair, two tests reproduced damage to the original journal or acceptance of ambiguous occupied slots. The existing oversized-legacy-row recovery test still passes. TypeScript and policy drift checks passed; final typecheck, production web/Android/iOS JavaScript exports, formatting and diff checks passed after the larger-text repair.
- Isolated Chrome with fictional records reproduced an unguarded unload and four exposed navigation tabs behind the privacy cover. The fixed build blocks the unload event when unsaved and exposes zero tabs behind the cover. An actual reload warning was dismissed without losing the note; retry saving clears the warning condition. Encrypted backup download, wrong-passphrase rejection, simulated quota failure during restore and successful retry all passed with the journal retained.
- Browser checks passed at **320 × 740**, **390 × 844** and **1280 × 900**, including light/dark views, daily-modal keyboard containment, return navigation, heading semantics, tab/period-date selected state and busy/disabled creation controls. A 320-pixel policy check with **200% CSS text** initially clipped Close privacy; after repair its full button fits and closes the screen. This is not an Android font-scale or TalkBack pass. Screenshots and fault-injection evidence remain in ignored `artifacts/qa/0.25.0/`.
- Native Android preview and production Release builds passed; all **190 checked application/configuration/asset/native inputs** match both build caches. Final artifact audits passed identity/version, privacy flags, reviewed permission allowlist, compiled backup exclusions and native ELF alignment. The preview has **18** ARM64 libraries; the store bundle/APKs have **36** across ARM64/x86_64. All pass **16 KiB ELF alignment**, and all APKs pass 16 KiB ZIP alignment. Bundletool 1.18.3 validated the AAB and generated an audited universal APK. JAR/APK signatures passed with unchanged preview/upload certificates.

| Final local artifact                                                      |      Bytes | SHA-256                                                            |
| ------------------------------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `artifacts/android/trifelle-preview-0.25.0-arm64-v8a.apk`                 | 60,840,108 | `73d9eed0f233c4d1fe625e0611da8de1e9a4afb793580470875ce3edd204a7f4` |
| `artifacts/android-store/trifelle-0.25.0-upload.aab`                      | 61,337,497 | `a35878ea0f111b59fae6e34d37e7bb4846967da0a167106b012c86adf2fc3cb4` |
| `artifacts/android-store/trifelle-0.25.0-store-local-test.apk`            | 78,768,338 | `c051648705d489be50543a8bb1ffb7bd64d7a640922b8d2b1cf2a46888482f45` |
| `artifacts/android-store/trifelle-0.25.0-upload-bundletool-universal.apk` | 78,859,519 | `a8153f2d7b356a0b2a0a50438467338a1ae6499ff52639d48b30adda582158d0` |

The policy wording now refers to the local app rather than one preview version; data practices are unchanged. The refreshed public-site ZIP was checked against its five source files and remains unpublished. No account changes, Play upload, native iPhone rebuild or 1.0 decision occurred.

**Device checks remain:** ADB reported no attached device and no configured emulator was available. Native TalkBack, actual font scaling, biometric/picker transitions, Flip5 folding, low-storage/process interruption, long-history performance, reminders, Inspire 3 and Play installation require the [0.25.0 checklist](android-testing.md#0250-accessibility-and-recovery). The browser warning cannot protect against process termination, and separate photo/biometric/reminder cleanup is not atomic with journal replacement. The last broad owner-reported phone pass remains 0.15.0, with later partial feedback.

## Android privacy and store packaging — October 30, 2026

Preview **0.24.0 / build 29** adds a bundled policy accessible before setup/while locked and from Your data. The same source generates the public HTML and native Health Connect explanation. Release variants remove direct internet, remote-push/referrer and 16 unused launcher badge permissions; Firebase auto-init is disabled/removed. Explicit backup exclusions cover all nine supported legacy/cloud/device-transfer domains, including preferences and device-protected storage. See the [bounded audit](android-privacy-audit-2026-10-30.md); this is not a penetration test or proof of all OEM behavior.

- `pnpm check`: TypeScript, generated-policy drift detection and **275/275 tests passed**, no skips. `pnpm build:all` passed web and Android/iOS JavaScript/Hermes exports. Native Android Release compilation passed for the existing preview and separate production identity. All **189 checked application/configuration/asset/native inputs** match each build cache. Repository formatting, diff checks and new PowerShell/Python script syntax checks passed.
- Browser checks passed at **320 × 740**, **390 × 844** and **1280 × 900**: policy open/close, Escape, scroll to contact controls and public HTML without horizontal overflow or captured page errors. Dark/offline policy access, preserved setup draft and return to Your data passed. Browser inspection found tab selection was not exposed through the old accessibility prop; explicit `aria-selected` now passes the DOM check. Native TalkBack remains untested.
- Google **bundletool 1.18.3** validated the final AAB and generated a signed universal APK. AAB signature verification and all three APK signature checks passed. Preview certificate is unchanged; the dedicated upload certificate is recorded in the [build guide](android-store-build.md). Play App Signing and distribution are not configured by these local checks.
- Final artifact audits passed CRC, identity/version, target API **36**, non-debuggable release, disabled backup/cleartext/Firebase initialization, retained local notification receiver, allowed permissions and screenshot configuration. APK inspection verified all backup exclusions and **16 KiB ZIP alignment**. Every native library passed **16 KiB ELF segment alignment**: 18 ARM64 libraries in the preview; 36 across ARM64/x86_64 in each store artifact. No 16 KiB runtime pass is claimed.

| Final local artifact                                                      |      Bytes | SHA-256                                                            |
| ------------------------------------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `artifacts/android/trifelle-preview-0.24.0-arm64-v8a.apk`                 | 60,840,584 | `6d6a9ae2a2316a30dcae553d9e134978b0b1f9494535cfe155a13100089654a4` |
| `artifacts/android-store/trifelle-0.24.0-upload.aab`                      | 61,336,867 | `cbc34125b75d1fac776e0fe55e07da7e93010c0fe03e71eefc810c81352cd6b1` |
| `artifacts/android-store/trifelle-0.24.0-store-local-test.apk`            | 78,768,806 | `f2308e228573aab8fa72ab82c0043d6c665c641e7fec97ca09c8be20eaf8f71b` |
| `artifacts/android-store/trifelle-0.24.0-upload-bundletool-universal.apk` | 78,859,519 | `44b01548cf31ebb08c1887537fa9200b8894dc3a2b05a5170c377a1829920229` |

The policy/support-only ZIP and 512-pixel copy of the approved icon are prepared under ignored artifacts. Listing copy, Data safety candidates and reviewer instructions are documented. No public site, Play upload, account conversion, purchase, support email or 1.0 release occurred. Credential recovery needs an owner-controlled backup; the local DPAPI password is not portable to another Windows identity.

**Hardware and account work remains:** no connected device or configured emulator was available. Test update/retention, Health Connect with the Inspire 3, local reminders after the manifest changes, support intent, policy navigation/TalkBack, production screenshot protection and backup/transfer behavior using the [0.24.0 checklist](android-testing.md#0240-privacy-and-store-preparation). The last broad owner-reported phone pass remains 0.15.0, with later partial feedback. Hosting, organization verification, final declarations/assets and actual Play delivery remain separate requirements. No new native iOS device result or clinical claim is made.

## Android storage and export hardening — October 30, 2026

The owner authorized Play Store preparation. Preview **0.23.0 / build 28** moves the Android journal envelope from a single SQLite value into verified private ciphertext files with a small committed pointer. Legacy data migrates on the first successful save. Encryption, journal content format **10**, backup portability, preview package and signing certificate remain unchanged. Android downgrades after migration are unsupported. Web/iOS keep their existing storage backend.

- `pnpm check`: TypeScript and **275/275 tests passed**, no skips. The 15 new file-storage tests use fictional records, including an encrypted journal above 6 MiB, readback/truncation failures, failed/ambiguous commits, legacy migration, corruption and explicit restore, concurrent operations, interrupted deletion and existing `JournalWriter` integration. Simulated database/file failures do not prove physical power-loss behavior or native storage latency.
- `pnpm build:all`: production web, Android and iOS JavaScript/Hermes exports passed after the final share-handoff changes. Formatting and diff checks passed. No new layout or physical-device validation is claimed.
- Native Android Release compilation passed. The final `artifacts/android/trifelle-preview-0.23.0-arm64-v8a.apk` is **60,827,991 bytes**, SHA-256 `1238c40fdca10d99127b266de58cbcdbb4147ddb1a19315971af0578dcf0632e`. Package `com.liambic.cycletracker.preview`, version **0.23.0 / 28**, minimum API **26**, target **36**. All **182 checked application/configuration/asset/native inputs** matched the build cache.
- APK signature verification and 16 KiB ZIP alignment passed. Certificate SHA-256 remains `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`. Final manifest inspection confirms `allowBackup=false` and the absence of `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `READ_MEDIA_IMAGES` and `SYSTEM_ALERT_WINDOW`. This does not establish all OEM backup/device-transfer behavior, native ELF alignment or a 16 KiB runtime pass.
- Native CSV/backup, PDF and attachment export paths now use unique private cache folders. Android keeps handed-off files until next cold startup because the installed `expo-sharing` module resolves its promise on the chooser activity result, not an acknowledgement that the destination consumed the file. Pre-handoff failures and iOS completion clean up immediately. Startup cleanup uses the existing retry gate before journal content mounts, including exact filenames used by older previews. Receiving-app timing, cancellation and persisted destination files remain phone checks.
- Confirmed shared publisher/contact from the **Worthward Dev** reference: **Plowden Digital**, **plowdendigital.apps@gmail.com**. The owner confirmed a recent personal Play account and that Plowden Digital is currently only a publisher name. Current official health-app account rules introduce an unresolved organization-verification requirement. The [release plan](play-release-plan.md) records the source, account-conversion route, conditional testing requirements and remaining disclosure/build work. No account changes, messages, Play upload or publication occurred.

**Device validation pending:** update an existing journal, save/restart, passphrase/biometrics, backup restore, larger histories and sharing through actual Android destinations. Use the [0.23.0 checklist](android-testing.md#0230-storage-and-export-hardening) with the consolidated checks. No connected device/emulator runtime was available for this slice. The last broad owner-reported phone pass remains 0.15.0; later feedback is partial. No 1.0, production-access approval, new iPhone runtime pass or clinical-validation claim.

## Remote Windows tester handoff — October 29, 2026

The tester is remote and has their own Windows PC. The existing **0.22.0 / 27** test kit was refreshed with explicit Windows extraction and local signing instructions. The IPA is unchanged from the October 27 device build; the archive contents were checked against its recorded SHA-256. This is an installation-documentation update, not a new app build or a physical-device pass. The tester uses their own Apple Account and USB connection; no credentials or phone access have been supplied to this workspace. The iPhone model, iOS version and installation result remain pending.

## Native iPhone sideload package — October 27, 2026

The owner has no Mac or paid Apple Developer membership and directed preparation of a version for physical iPhone installation. A native Release **iPhoneOS ARM64** archive is now packaged as an unsigned IPA for local signing with a free Apple Account in Sideloadly on Windows. This is preview **0.22.0 / 27**, with no visual, domain, storage-format or prediction change.

- [Device workflow 40508179298](https://github.com/liambic82/cycle-tracker/actions/runs/40508179298) passed on `d35b88e` with Xcode 26.6. The CommonCrypto vectors and native device compilation passed. No Apple signing credentials were supplied to CI.
- `artifacts/ios-device/verified-build/trifelle-preview-0.22.0-iphone-unsigned.ipa`: **36,602,438 bytes**, SHA-256 `da74586baceb0e50ff5b16aa07dd79dd794e4be91c163f98f3340638e37f9316`. The ZIP CRC check, preview identity, version/build, minimum iOS **16.4**, Face ID description, standalone JavaScript and all **12 physical-iOS ARM64 binaries** passed the audit both in CI and after download on Windows. The outer CI ZIP matched GitHub's SHA-256 `c2bf2329db0b2640ab7ee4de3c6a764953329cb5b6164a4922f8a398659693c0`.
- The audit was also exercised against the actual prior ARM64 simulator executable and correctly rejected its Simulator platform value, rather than accepting any ARM64 binary as device-compatible.
- Expo config introspection and the generated native entitlements check confirm no additional signing capabilities. A config plugin removes the unused APNs entitlement and remote-push background mode. Local reminders remain enabled; no remote-push token flow exists in the app.
- [App checks 40508179285](https://github.com/liambic82/cycle-tracker/actions/runs/40508179285) passed formatting, TypeScript/domain tests and all production JavaScript exports. Local typecheck, Bash/Python script syntax, config introspection and diff checks passed.
- The official Windows Sideloadly installer was downloaded into ignored local artifacts. Windows reports no Authenticode signature; it was not executed and no Apple desktop software was installed or removed. Apple Account authentication, device trust and Developer Mode remain actions for the owner/tester on their computer and phone.

**Not yet validated:** signing, provisioning, installation or runtime on a physical iPhone. The target iPhone model/iOS version and USB access have been requested but not supplied. The seven-day free-signing refresh and account/identifier continuity are documented in the [installation guide](ios-testing.md#native-iphone-package-and-free-account-installation). No TestFlight/App Store submission or paid service was started. Build outputs, signing tools and credentials stay out of Git.

## Trifelle integration and initial iOS port — October 27, 2026

The owner approved the concrete Trifelle identity/motion proposal and requested an iOS test version after integration. Preview **0.22.0 / build 27** applies the name, clover, 2.4-second clockwise loading accent, reduced-motion fallback, static native launch marks, web icons and report branding. App IDs, schemes, signing identity, storage keys, journal format **10** and the encrypted envelope remain unchanged. No prediction, research-record or approved calendar-layout change is included.

- `pnpm check`: TypeScript and **260/260 tests passed**, no skips. The existing PDF metadata assertion was updated to the approved Trifelle title. No cosmetic implementation-mirroring tests were added.
- `pnpm build:all`: production web plus Android/iOS Hermes exports passed. These are JavaScript checks, not native iOS compilation or physical-device results.
- Frozen dependency installation and formatting passed. Expo's Apple autolinking resolver identifies `CyclePassphraseCryptoModule` and its local podspec. The new macOS workflow compiles the actual CommonCrypto helper against shared compatibility vectors before attempting a Release simulator build; its result must be recorded separately.
- Generated launcher, adaptive/monochrome, notification and light/dark splash assets were inspected as rendered vectors. The approved geometry and fixed upper-right accent remain consistent; the animation uses the approved clockwise intervals and no forced launch delay. Static asset inspection does not establish native motion, accessibility or responsive layout behavior.
- Browser automation inventory was empty in this session, so no fresh browser interaction/layout or runtime reduced-motion pass is claimed. Source review verified the platform reduced-motion and visibility APIs. No real journal was opened or changed.
- Android Release compilation passed. `artifacts/android/trifelle-preview-0.22.0-arm64-v8a.apk` is **60,797,711 bytes**, version **0.22.0 / 27**, label **Trifelle Preview**, package `com.liambic.cycletracker.preview`, minimum API 26, target 36, ARM64. Signature and 16 KiB alignment checks passed; certificate SHA-256 remains `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`. APK SHA-256: `2fb5cd625ab5eca8713181f9b85955e90300141a0c04f80cf51203e2e0dd5eb6`.
- The first macOS native check caught an unavailable `explicit_bzero` symbol before app compilation. The helper now uses Darwin's `memset_s`. [The corrected native run](https://github.com/liambic82/cycle-tracker/actions/runs/40461106974) passed: **4/4 shared CommonCrypto vectors**, invalid-salt rejection and buffer clearing, native Expo/Swift module compilation, standalone Release simulator packaging, installation and launch. The iPhone 17 Pro simulator's light/dark welcome captures were inspected: Trifelle renders correctly with readable text and themed surfaces. No interactive journal, animation, biometrics, notification or physical-iPhone pass is inferred from those captures.
- iOS archive: `artifacts/ios/verified-build/trifelle-preview-0.22.0-ios-simulator-arm64.zip`, **37,188,906 bytes**, SHA-256 `2f542a781972c80bef8bbdba30cf1966fdcfdc592283cec7d9090a8099a518da`. Its Info.plist and Mach-O identify ARM64 `iPhoneSimulator`, **Trifelle Preview 0.22.0 / 27**, minimum iOS 16.4, the expected preview bundle identifier, Face ID usage wording and launch storyboard. The downloaded enclosing CI artifact matched GitHub's digest before extraction.
- The standard GitHub App checks also passed for `aec2248`. All **166 checked Android application/configuration/native inputs** matched the build cache (excluding iOS-only source and documentation). The local production server returned HTTP 200 for the Trifelle page, manifest, install icons and service worker; this is a resource-serving check, not a browser interaction pass. The brand kit is packaged locally under `artifacts/brand/trifelle-brand-kit-0.22.0.zip`.
- No signed iPhone IPA or TestFlight upload has been produced; Expo/Apple account access and the target device details are pending. See [iOS build/install guidance and limits](ios-testing.md) and [Android update checks](android-testing.md#0220-trifelle-branding).

No new physical phone pass, wearable pass or 1.0/store-release decision is claimed. Apple Health import and an iOS widget are outside the first iOS preview; transferred sleep copies remain readable.

## Calendar & journal — October 18, 2026

The owner explicitly approved Calendar & journal, including History and wearable sleep. Preview **0.21.0 / code 26** implements [that proposal](layout-proposal-2026-10-17.md). Journal format **10**, import/permission behavior and prediction methods remain unchanged. No health records, frozen research inputs/results or credentials were modified.

- `pnpm check`: TypeScript and **260/260 tests passed**, no skips. Final presentation-only adjustments also passed typecheck. Production web export passed. No implementation-mirroring tests were added for cosmetic changes.
- Browser checks used fictional sample data at confirmed **320 × 740**, **390 × 844** and **1280 × 900**, with light/dark appearances and no document horizontal overflow. Calendar controls are visible before the grid, Month/Year selection targets the requested view, January 2025 and December 2026 open visibly, and Find date reaches February 2024 for a leap-day jump. Continuous scrolling extended later months and prepended October–December 2024 before January 2025. A direct tap on January 11 returned its cell to **y = 251 px before and after** editing/closing.
- Journal checks covered adjacent-day navigation, the combined symptom list, unpinning a logged symptom without hiding/duplicating it, section reordering, observation saving/reopening, manual sleep, flow/product and dose forms, and deletion confirmation without deletion. Escape exercised the modal Back callback, including returning from nested product/dose forms. Explicit-save forms show the appropriate Save/Add action; pending/error persistence feedback takes priority, and retry is available inside the modal. Native Android Back and real storage-failure UI still require device validation.
- History displays recorded charts first and retains units and incomplete values. Two fictional sleep sessions imported together; existing manual sleep stayed separate. Missing stage totals showed Unknown. Source selection and explicit import-on-unlock choice remained available; demo checking is disabled and claims no device connection. Opening a saved night and closing returned to Saved nights. Browser warning/error logs were empty in checked flows.
- Production Android release build and final incremental packaging succeeded. All **170 application/build inputs** matched the workspace. Verified `artifacts/android/cycle-tracker-preview-0.21.0-arm64-v8a.apk`: package `com.liambic.cycletracker.preview`, version **0.21.0 / 26**, minimum API 26, target 36, arm64-v8a. Health permissions remain Sleep and optional older history only. Signature verification passed with unchanged certificate SHA-256 `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.
- Final APK SHA-256: `1cd07caf959956595869d436c27c9acc3ff9159a1951db713ccc488aeecb805f`. The final web bundle was reloaded and smoke-checked, including four-week February 2026 and phone/desktop rendering. Larger native font scales reserve additional month-heading space; actual Android font scaling remains pending. Formatting checks use the existing checkout line endings. Screenshots, logs and outputs stay ignored under `artifacts/qa/0.21.0/` and `artifacts/android/`.
- **No new physical-device pass.** Pixel 7 / Android 17, Galaxy Z Flip5, Inspire 3 permissions/lifecycle, large system text, TalkBack, keyboard, folding and native gesture timing remain [focused handoff checks](android-testing.md#0210-calendar--journal). Last broad owner-reported phone pass remains 0.15.0; later feedback is partial evidence. No 1.0/store-release decision or clinical-validation claim.

## Navigation repair — October 17, 2026

The owner authorized fixing the reviewed navigation bugs before presenting a layout proposal. Preview **0.20.1 / code 25** measures the destination after committed layout, targets calendar controls or the journal as appropriate, prevents stale navigation callbacks from overriding a later request, and explicitly captures/restores the month-relative position around a day editor. The design proposal remains [unimplemented and awaiting approval](layout-proposal-2026-10-17.md). No journal schema, domain, permissions or prediction changes.

- `pnpm typecheck` and production web export passed. Browser checks used fictional sample data at confirmed **320 × 740**, **390 × 844**, and **1280 × 900** viewports. Year-to-January/December selection, Month/Year/Day switching, previous day, a leap-day date jump and forms beneath an expanded hormone guide reached visible destinations. Browser warning/error logs were empty in the checked flows. No new domain tests were added; the earlier **260/260** run remains the domain-test evidence, not a newly rerun suite.
- A direct tap on July 11 returned its cell to **y = 295 px before and after** closing, despite the journal changing height. Earlier measurements made with locator clicks were confounded by the automation tool centering the target before clicking; the review's 31 px observation is not reliable evidence of app-induced drift. Native gesture/anchor behavior still needs the focused device check.
- Android release compilation succeeded; all **169 application/build inputs** in the build cache matched the workspace. APK: `artifacts/android/cycle-tracker-preview-0.20.1-arm64-v8a.apk`, package `com.liambic.cycletracker.preview`, version **0.20.1 / 25**, API 26 minimum, target 36, arm64-v8a. Health permissions remain Sleep and optional older history only. Signature verification passed with unchanged certificate SHA-256 `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.
- APK SHA-256: `d4c19c65c08cf79f723555fb19b7781a3e77c99e2483dc27e8ac1cd86767f9f5`. Build outputs, screenshots and logs stay ignored under `artifacts/`. The proposal was checked separately for both variants, local interactions and narrow wrapping; its sample save/connection states are illustrative.
- No physical phone, wearable, large-system-text or TalkBack pass is claimed. [Focused 0.20.1 retest](android-testing.md#0201-navigation-repair). The existing first-screen hierarchy and repeated controls are design work awaiting approval, not silently included in the repair.

## Layout review — October 17, 2026

The owner's report that a tester thought the app looked broken prompted a review of **0.20.0**. Three navigation defects remain open: year-grid month selection can land on the wrong month, switching views hides the selected view, and daily detail forms can open below the viewport. [Reproductions, screenshots, limitations and acceptance criteria](layout-review-2026-10-17.md).

Browser inspection used fictional records at 320/390 px and desktop widths, with light/dark checks. Pinning, section reordering and a two-session sample sleep import worked; the period range form accepted selection. Typecheck and **260/260 tests passed** outside the sandbox after temporary-file restrictions affected the first run. Passing tests do not close the layout findings. Opening/closing a day retained the month but moved the observed cell by 31 px; exact anchor retention and native gestures remain open. No app code, APK or new device pass resulted from this review.

## Approved daily-use improvements — October 16, 2026

The owner approved the presented **Journal first** proposal and explicitly requested testosterone in the hormone guide. Preview **0.20.0**, Android code **24**, implements that scope. [Approval and implementation](testing-feedback-2026-10-16.md) · [Focused device checklist](android-testing.md#0200-journal-first-and-foreground-sleep-import).

- Journal format **10** adds section order, pinned symptoms, an optional chosen-source foreground-import preference, removed-record suppression and last-check metadata. Formats 1–9 migrate without changing records. New encrypted backups need 0.20.0+. Restore retains order/pins/suppression but disables automatic import and clears last-check status; no OS grant is restored.
- `pnpm check`: TypeScript and **260/260 tests passed**, no skips. Thirteen new tests cover preference recovery, pin/order isolation, encrypted roundtrip, restore reset, source filtering, atomic validation, deduplication, source corrections/overlaps, future dates, source absence, removal/Undo/reimport, cooldown/in-flight guarding, permission loss, lifecycle invalidation, a rapid new unlock, concurrent manual edits and storage failure. Existing import limits, timestamps/timezone behavior, exports, other records and prediction tests still pass. The existing pnpm dependency-verification workaround skips no app checks.
- Production web export succeeded. Browser QA used fictional sample data only: pinning Back pain left the logged count unchanged; moving observations before symptoms changed order; full browsing shows pins first; existing flow/period/product controls remain accessible; selecting/closing a calendar day retains the month list; upward scrolling prepended July–September before October without a date-selection reset. Checked source-specific sleep opt-in in demo, batch import of two fictional nights and direct Saved sleep nights access. The demo performs no native reads.
- Responsive checks cover desktop, 390 px and 320 px browser widths, with light/dark guide rendering and no document horizontal overflow at 320 px. The hormone guide starts collapsed and contains three distinguishable lines/legends, schematic relative-scale wording, individual variation and a medical-advice disclaimer. Browser error/warning logs were empty during the tested flows. Screenshots are ignored under `artifacts/qa/0.20.0/`.
- Final native Android release compilation succeeded. The final two UI adjustments were packaged with an incremental build in the existing ownership-checked build cache; all **169 application/build inputs** matched the workspace. Verified APK `artifacts/android/cycle-tracker-preview-0.20.0-arm64-v8a.apk`: package `com.liambic.cycletracker.preview`, version `0.20.0` / `24`, API 26 minimum, target 36 and arm64-v8a. Health permissions remain only Sleep and optional older history; no background health permission was added. `apksigner verify` passed, with the unchanged certificate SHA-256 `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.
- Final APK SHA-256: `bd6b95dab149c0c83648f1bc5fb88dd0897187d33b076494531c8caec0962b00`. APK/checksum, temporary rebuild helper, logs and screenshots stay ignored. Final UI changes passed typecheck, production web export and targeted formatting checks. Temporary QA browser tab/server were closed and the viewport override reset.
- Real Android gesture timing, large system text, TalkBack, rotation/folding, native lifecycle/permission/storage edges and actual Fitbit Inspire 3 import-on-unlock remain **pending device validation**. Compilation and synthetic tests do not establish wearable compatibility or clinical validation. October 16 feedback remains partial evidence; the last broad owner-reported phone pass remains 0.15.0.
- No prediction algorithm, frozen research plans, participant records or saved results were changed or rescored. The testosterone illustration is hand-authored educational content with primary sources linked in the app and feedback record; it is not a personalized prediction or a clinical model. No 1.0 release decision.

## Tester feedback: period ranges and bulk sleep import — October 12, 2026

Preview **0.19.0**, Android code **23**, addresses the [recorded product feedback](testing-feedback-2026-10-12.md). The owner clarified that importing sleep nights individually was the main friction. The tester reported installing the latest preview, adding historical periods and creating a backup; this is partial real-device evidence, not a full checklist pass or backup-restore verification.

- Calendar and Your data now offer **Add period**, with first/last dates in one form, optional flow details and **Add another period**. Every selected day records bleeding without guessing intensity. Existing daily details are preserved; conflicting flow, internal boundaries and overlapping completed periods reject the whole operation. Returning to the calendar selects the new period's first day.
- Sleep import offers individual selection, **Select all new nights**, one batch review/import and direct access to saved nights. Changed copies require explicit selection and show a replacement warning; overlaps are identified and remain separate. Manual sleep stays unchanged. Importing an invalid/stale batch cannot partially modify the journal.
- Journal format **9** adds unspecified bleeding intensity. Formats 1–8 still migrate; format 8 values and encrypted-backup round trips are covered. New backups require preview **0.19.0 or later**. Encryption and device permissions are unchanged.
- `pnpm check`: TypeScript and **247/247 tests passed**, none skipped. Nine new tests cover range dates, leap days, duplicates, conflicts, preserved observations, format migration, backup/export/report semantics, batch deduplication, stale/invalid/future records, timezone fallback and overlaps. Final UI adjustments passed another typecheck; production web export and native Android release build succeeded. The existing pnpm dependency-verification workaround skipped no application checks.
- Production-browser QA used only fictional sample data. Saved January 10–14 in one action; confirmed unspecified flow, calendar focus, repeat-entry reset and rejection of overlapping January 11–13. Checked desktop, 390 px and 320 px layouts; the narrow form had no horizontal overflow. Imported two sample sleep nights together, backed out of review without importing, confirmed already-imported selection was disabled, and opened a saved night's daily record. Manual sleep stayed visible separately. Screenshots remain in ignored `artifacts/qa/0.19.0/`.
- Built `artifacts/android/cycle-tracker-preview-0.19.0-arm64-v8a.apk`; verified package `com.liambic.cycletracker.preview`, version `0.19.0` / `23`, API 26 minimum, target 36 and arm64-v8a. `apksigner verify` passed; certificate SHA-256 remains `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.
- APK SHA-256: `6d08432610029f14949f0825511116531c6f9085da6cdc421e80c3a92506eabf`. APK, checksum and screenshots stay ignored. The [focused phone checks](android-testing.md#0190-period-ranges-and-bulk-sleep-import) remain pending, including actual Fitbit/Health Connect batches, restart persistence, larger text and TalkBack. No 0.19.0 hardware pass or 1.0 release decision is claimed.
- Frozen prediction plans, participant inputs and aggregate results were not changed or rescored. The original research execution still requires its archived revision; do not update frozen hashes for this release.

## Internal prediction review and disclaimer — October 12, 2026

The owner explicitly declined independent prediction review and requested assistant-led statistical review plus an in-app disclaimer. The [completed internal review](prediction-statistical-review-2026-10-12.md) replaces the external-review gate; the old [proposal](prediction-independent-review.md) is archived. Earlier dated entries below preserve their historical status, and their independent-review requests are superseded by this decision.

- Reviewed chronology/leakage, participant separation, shared-case selection, pooled versus participant weighting, paired bootstrap, missing outcomes/context, extreme errors, multiplicity and claims. No evidence supports replacing the median with the fixed weighted candidate. This is internal methodological review, not clinical validation or an external professional endorsement.
- `node scripts/review-period-results.mjs` passed consistency/provenance checks for all three original aggregate reports without opening participant records or invoking the evaluator. A labeled post-result calculation shows the largest single error contributes 9.92% / 28.70% / 13.03% of median-method total absolute error in development/calibration/test. No new exclusions, intervals or tuned results were generated.
- Verified the original execution freeze before the package-version bump. Production domain code, frozen plans, inputs and saved results are unchanged. Reproducing the original frozen execution requires its archived revision; preview 0.18.1 intentionally changes the package manifest. Do not alter frozen hashes to admit later app releases.
- `pnpm check`: TypeScript and **238/238 tests passed**, with no skipped checks. Production web export and native Android release build succeeded. The existing pnpm dependency-verification workaround skipped no application checks.
- Preview **0.18.1**, Android code **22**, adds the body-size medical-advice paragraph before prediction controls and a short label beside an offered date. Existing experimental/context/completeness/contraception/range wording remains. No domain, journal-format, vault or visual-design change.
- Production browser QA used only the fictional sample journal: disclaimer present with estimates off and enabled, offered-date label visible, unknown/changing-cycle contexts withheld, session opt-in reset after leaving/reopening, desktop and 390 px phone-width wrapping readable, and no horizontal overflow at 390 px. Screenshots are in ignored `artifacts/qa/0.18.1/`. Phone-specific larger text, TalkBack, folding and native offline behavior remain in the [device checklist](android-testing.md#0181-prediction-disclaimer-patch).
- Built `artifacts/android/cycle-tracker-preview-0.18.1-arm64-v8a.apk`; verified package `com.liambic.cycletracker.preview`, version `0.18.1` / `22`, API 26 minimum, target 36 and arm64-v8a. `apksigner verify` passed; certificate SHA-256 matches 0.18.0: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.
- APK SHA-256: `1da1a026046a27559177581abe4488d772469416de88212b1e1a06f4b774cc8b`. APK, checksums and QA screenshots stay ignored. No new phone pass is claimed; the consolidated 0.18.x hardware checks remain pending and the last owner-reported pass remains 0.15.0. No 1.0 release decision.

## Prospective prediction-review preparation — October 11, 2026

The owner authorized the next step after held-out results. Prepared a [prospective protocol draft](prediction-prospective-protocol.md), [independent-review package and response form](prediction-independent-review.md), [new-data suitability assessment](prediction-data-suitability.md) and non-executable [readiness record](../research/protocols/period-prospective-review-v1.json).

- Reviewed the journal and session-only estimate controls: existing exports cannot reconstruct every prior entry revision, context answer or issued forecast. The draft specifies as-known input snapshots, actual issue times, immutable forecasts, observation coverage, outcome adjudication, late targets and missing-outcome accounting. Capture is specified, not implemented.
- Checked primary reporting/methodology sources and current public Marquette, Clue, SWAN/NIA, mcPHASES and MENISCUS documentation. No candidate was accepted for full-policy/prospective validation. Access failures and unverified fields are recorded; no participant files were acquired, provider contacted or agreement accepted.
- Independent reviews remain pending. Sample size, follow-up, meaningful acceptance thresholds, cohort access and study oversight are explicitly unresolved, not implicitly approved. Ordinary phone passes are not research enrollment or accuracy validation.
- Documentation links, JSON readiness fields, baseline policy/version references, formatting and Git whitespace were checked. The previous frozen comparison code, plan and aggregate hashes remain unchanged. No forecasts were rescored. This documentation-only step adds no tests; the last executable verification remains TypeScript and **238/238 passing tests** from the held-out implementation.
- Preview remains **0.18.0**, with no app/UI/native/vault changes, new APK, telemetry or hosting. The consolidated phone pass and qualified independent review remain open dependencies.

## Held-out prediction comparisons — October 11, 2026

The owner authorized moving forward. The [engineering review](prediction-heldout-review.md), separate runner and synthetic checks were committed as **`a643590` before either held-out group was scored**. The [results record](prediction-heldout-results.md) preserves separate calibration and final-test outcomes.

- `pnpm check`: TypeScript and **238/238 tests** passed. Nine new checks cover prerequisite ordering, returning saved results without evaluation, interrupted/concurrent executions, changed/incomplete output, execution/code hash changes, argument rejection and fictional held-out histories. The pnpm store workaround skipped no checks.
- The public-only freeze review matched all original preparation/analysis/production hashes and Node `v24.19.0`. No participant records were opened by that review. The existing engine, plan, methods, eligibility assumptions, exclusions and metric definitions remained fixed.
- Calibration ran first: 28 participants, 1,457/1,961 conditional offers, 1,436 scored cases. Median/weighted MAEs were 5.40042/5.50000 days; paired contrast +0.09958 days (95% participant-bootstrap interval +0.03523 to +0.14880).
- Final test ran once under the same execution freeze and verified calibration prerequisite: 42 participants, 2,026/2,729 offers, 1,989 scored cases. Median/weighted MAEs were 5.66616/5.72700 days; paired contrast +0.06083 days (interval +0.01090 to +0.09979). All 2,000 primary replicates were defined in each group. No tuning occurred between groups or after outcomes.
- A subsequent call for each group returned `replayed-saved` and verified saved bytes without invoking the evaluator. Aggregate-only reports were copied into Git; raw/prepared records and execution claims remain ignored. Calibration report SHA-256: `b5bf68c84878b97766c4e6f7ea456f10183d19925cbe0109a5feb873e1392976`; final-test report SHA-256: `1f64cb0b90daba66566810d57adfe47f20f41924f5f5b1668293035f38ad61b5` (original bytes / repository LF).
- Very long recorded gaps remain scored (median largest errors 2,226 calibration and 1,468 test days). Missing source context prevents interpreting these as validated physiological cycle errors. No production, UI, native, vault, version or APK change accompanied this research step. Independent clinical review and the consolidated 0.18.0 device pass remain outstanding.

## Controlled prediction comparisons — October 11, 2026

The owner requested implementation. The runner and metric definitions were committed as `e4abfd0` before the first external development run. [Methods/results](prediction-controlled-comparisons.md) and the aggregate-only [report](../research/results/zenodo-development-comparison-v1.json) record the execution.

- `pnpm check`: TypeScript and **229/229 tests** passed. Ten new checks verify hand-computed stable/drifting/extreme examples, paired participant bootstrap and undefined replicates, error quantiles/signs, PRNG sequence, order invariance, participant-group isolation, annotation isolation, checksum failures and held-out CLI refusal. Existing domain/storage/research tests remain passing; the pnpm store workaround skipped no checks.
- `pnpm research:compare-zenodo` verified the prepared development inputs and evaluated 128 people, with 8,162/10,956 conditional offers and 8,068 known targets. Median/weighted MAEs are 4.8618/4.9243 days; the paired weighted-minus-median contrast is +0.06247 days (95% participant-bootstrap interval +0.04158 to +0.08114). The existing benchmark's separate aggregation matched all five MAEs and offered/scored counts under the same assumptions; it shares the same production policy and is not an independent clinical validation.
- A second run returned `verified-existing` with identical report bytes. Report SHA-256: `a3e04dcba11e28d9378757a6a9bd920930d33726e3bee0b7a827a69de4d0929d`. All 2,000 primary bootstrap replicates were defined. No participant IDs, dates or individual rows are in the committed report.
- Very long recorded gaps remain scored. The median's largest error is 3,893 days; a post-run diagnostic counted 39 scored target intervals over 90 days, including 24 over 365. These are not verified physiological cycle lengths. No target exclusions, model settings or production rules were changed after results were observed.
- Calibration/final-test selection is rejected before file access. Those forecasts remain unscored. Source eligibility is still unknown, with a labeled counterfactual used only in memory. No production/UI/native/vault change, version bump, APK or hardware-validation claim accompanies this research step.

## Prediction record preparation — October 11, 2026

The owner requested preparation for controlled comparisons. The [preparation record](prediction-record-preparation.md), [analysis plan](../research/protocols/zenodo-period-comparison-v1.json) and aggregate-only [manifest](../research/manifests/zenodo-preparation-v1.json) record the completed work.

- `pnpm check`: TypeScript and **219/219 tests** passed. Eight new checks cover exact versus conflicting duplicate rows, sorting without gap imputation, deterministic preparation, stable participant assignment, identifier/demographic omission, unknown context and no invented follow-up, separate audit annotations, non-overwriting writes and verified source boundaries/checksums. Fixtures are fictional. The pnpm store workaround skipped no checks.
- The source audit still matches all prior counts after parser reuse. `pnpm research:prepare-zenodo` created the real local bundle and then verified it byte for byte on a second run: 15,646 starts, 198 participants, 4 duplicate excess rows removed, 36 birth events excluded from starts, 1 birth-only identifier omitted. Development/calibration/test counts are 128/28/42 people; no participant appears in two groups.
- Participant records remain in ignored `research/private-data`. Only source/code/output hashes, attribution, semantics and aggregate counts are committed. Unknown context remains unknown; source birth annotations are retrospective audit information, not available-at-issuance predictors.
- No external forecast was scored and no model selected. Production policy, app UI/storage/native code and preview 0.18.0 are unchanged; no new APK or phone-testing claim. The conditional runner and external comparison/reporting are next.

## Prediction benchmark and dataset intake — October 11, 2026

The owner requested the next research step. The [benchmark/intake record](prediction-benchmark.md) documents the strict input contract, fixed participant assignment, weighted comparison, original-file provenance and aggregate source findings.

- `pnpm check`: TypeScript and **211/211 tests** passed. Twelve added checks cover normalization failures, split isolation/stability, observation-segment gaps, a 500-start history, unknown/empty results, the weighted comparator, aggregate CLI output, and source-intake date/duplicate/order handling. Existing tests still verify chronological target/observation isolation. The pnpm store workaround skipped no checks.
- `pnpm research:audit-zenodo`: source size, repository MD5 and local SHA-256 matched. The original contains 15,650 non-birth rows for 198 participants, including four exact duplicate excess rows and 19 descending within-person date transitions. Raw records remain under ignored `research/private-data`, also excluded from formatting. No normalization or forecast scoring was performed on those records.
- `pnpm research:benchmark` exercised development/calibration day-1 and test day-36 paths with the committed eight-person fictional fixture. The split names do not imply actual statistical calibration or external testing. No model was fitted and no held-out external forecast was inspected.
- Code changes are research-only: prefix replay now extends known starts incrementally, and long-history coverage verifies the bounded recent production window. Production policy, UI, native code, vault and preview version are unchanged. No new APK or device-validation claim accompanies this work.
- Source-specific context/segmentation rules, external evaluation, participant-cluster uncertainty, subgroup/quantile reporting and independent clinical/editorial review remain pending.

## Prediction research, production method unchanged — October 11, 2026

The owner selected prediction research. The [research record](prediction-research-2026-10-11.md) documents primary evidence, dataset access/limitations, a proposed validation contract, and a reproducible synthetic evaluation of the full existing policy.

- `pnpm check`: TypeScript and **199/199 tests** passed. Seven added research checks verify cold-start and censored-outcome denominators, future-target/observation isolation, withheld accuracy remaining unavailable, landmark expiry/follow-up boundaries, input validation and fixture immutability. The pnpm store workaround skipped no checks.
- The full-policy scenario script completed for 12 fictional histories at 0, 14 and 35 elapsed days. It calls the actual production method and preserves unexpected targets in day-1 scoring. A drifting example missed its historical range on all six scored outcomes; this is a synthetic limitation check, not population accuracy. The document records the exact day-1 results and reproduction command.
- Initial verification caught widened TypeScript fixture literals and a fixture that omitted the bleeding flow required to retain a start marker. Both research-only setup issues were corrected before the passing check; no production defect or clinical result is inferred from them.
- Public study text/abstracts, dataset metadata and terms were reviewed. No participant data were downloaded or analyzed, and no agreement/application/outreach was submitted. External-data/prospective evaluation and clinical/editorial review remain open.
- No app/UI, vault format or native code changed. Preview **0.18.0** remains the device build; no APK rebuild or new hardware pass is claimed. The last owner-reported phone pass remains **0.15.0**.

## 0.18.0 local Android completion batch — October 11, 2026

The owner directed local Android development first, a consolidated phone pass next, and iOS afterward; cloud sync and automatic background sleep syncing are deferred. Appearance should be easy to read, clean and clearly feminine. This batch preserves approved colors, serif headings and rounded surfaces, with a narrow-heading wrapping fix. It does not implement an unapproved layout replacement. The latest owner-reported phone pass remains **0.15.0**. [Implemented scope and open dependencies](android-completion.md) · [Consolidated device checklist](android-testing.md#0180-consolidated-local-android-test-build).

- `pnpm check`: TypeScript and **192/192 tests** passed. New coverage includes formats 1–7 migration, unknown versus zero, strict units/input, observation-only days and Undo, filtered CSV/PDF sections, attachment signatures/size limits and exact encrypted round-trip, medical edits, reminder identity collision rejection, recurrence/completion/permission/cancellation, shared queue bounds, strict CSV quoting/conflicts/duplicate handling, past-period boundaries, skipped-cycle estimate withholding and reviewed retrospective medication corrections with stale-review rejection and retained dose snapshots. The existing pnpm store workaround `--config.verify-deps-before-run=false` skipped no checks.
- Final production web, Android Hermes and iOS Hermes exports passed. Web: `index-1cccbb93244cce179a4eb0d0e4fa9522.js`; Android: `index-577a0025e79e4ea3a46c1d5fcd5619d3.hbc`; iOS: `index-84fd73436487557b7847bf4b55aaceaf.hbc`; offline cache: `815ff94febc8a06e`. The first sandboxed repeat export could not execute Hermes; rerunning with the existing compiler outside that restriction succeeded. iOS remains a bundle check only, not a native build/device result.
- Browser QA used fictional data only on isolated `127.0.0.1:4183`; the user's port-4173 journal was not accessed. Verified observation save with hot flashes 0, mood 7 and weight 130.25 lb; reopening retained values, and clearing then cancelling retained the saved form. Future appointments displayed on the correct calendar day without permitting future daily logs. Two same-test/unit lab results appeared in dated history.
- Chose a generated 895-byte fictional PDF through the real file picker, saved it as a medical attachment and exported it. The download event listener timed out, but the app reported completion and the actual named file in Downloads matched the original SHA-256 exactly: `eace0ec791314465b4463fae6d564924112501dcc194a5d01bc108356d51c499`. No real medical files were accessed.
- Reviewed and applied a fictional past medication correction. The review showed the affected interval and one retained dose; the schedule history displayed both the original and corrected plan. Added a seven-day care plan without enabling browser notifications, marked today's occurrence complete and verified its Undo control. Actual notification delivery and native history permission flows remain hardware checks.
- Guided historical-period import showed exactly two supplied boundary rows; reimport marked both unchanged and disabled Apply. A synthetic CSV selected through the file picker showed two valid dated rows; deselecting one applied only the selected row. Automated checks separately cover conflicts, invalid inputs and preservation of unrelated fields.
- Inspected 393 × 852, narrow 320 × 740 and dark desktop 1280 × 720 layouts. QA exposed a narrow shared page-heading overflow; bounding the existing text container fixed wrapping. Final narrow/desktop document widths matched their viewports. Fixed outdated medication/report help text, placed medical form errors by Save, and corrected the appointment-date label. No new palette, typography or layout direction was introduced.
- Exported the final Daily observations + Medical records doctor summary for October 6–11. The actual downloaded one-page PDF was rendered with Poppler and visually inspected: headings, dated values, explicit rating scales, lab-provided range, undated question and footer were readable without clipping. Notes stayed excluded. Earlier preview checks verified the future appointment was omitted and attachments contributed only counts. Automated tests verify independent test/medical/note selection. The report renderer itself was unchanged.
- Stopped the isolated preview server and opened a fresh tab from the cached shell. Adding a fictional doctor question worked offline. Final online/offline logs contained no captured warnings or errors. Exited sample mode, closed both QA tabs and reset the viewport. The QA server remains stopped.
- Standalone ARM64 APK built successfully, passed signature verification and 16 KB alignment, and retained certificate SHA-256 `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`. Verified package `com.liambic.cycletracker.preview`, version **0.18.0**, code **21**, minimum API **26**, target **36**, `allowBackup: false`, no debuggable flag, testing screenshots enabled and a **4,911,812-byte** embedded Hermes program.
- Manifest comparison against 0.17.0 found only the additional `android.permission.health.READ_HEALTH_DATA_HISTORY`; no background health permission. The private `JournalWidgetProvider` and its compiled provider/layout/background resources are present. Source inspection and compilation establish implementation, not native permission behavior, Fitbit compatibility, launcher behavior, delivery or device accessibility. **123 application/module/plugin/config files matched the final native build cache byte for byte.** No application code changed after the final builds.
- Journal content is **format 8**, preserving formats 1–7 through migration. New backups require 0.18.0+. Format, Git whitespace and repository documentation checks completed before commit. Independent security/accessibility/clinical review, prediction validation, actual vendor import samples and store preparation remain open; this APK is not a 1.0 release or a claim that all Android work has passed.

APK, signing data, fixture files and downloaded/rendered PDFs remain outside Git. The committed screenshot contains only the fictional sample form.

- File: `artifacts/android/cycle-tracker-preview-0.18.0-arm64-v8a.apk`.
- Size: **60,656,766 bytes**.
- APK SHA-256: `2c14dec3b53bdc374c8b4016d66626fbbb139d961970de8a8f4f86be122fde85`.

![Medical record form with the existing soft styling](screenshots/medical-record-mobile.png)

## 0.17.0 Health Connect sleep import — October 10, 2026

The owner selected **Fitbit Inspire 3** as the testing wearable and authorized development with “Let's go.” This is not a new phone-test result: the latest owner-reported phone pass remains 0.15.0. Preview 0.17.0 implements optional Android sleep import through Health Connect; actual Inspire 3 source availability, native permission flows and retention on the paired phone remain [device checks](android-testing.md#0170-fitbit-inspire-3-sleep-import). No real health records or Health Connect grants were used during development.

- `pnpm check`: TypeScript and all **171 tests** passed. Eleven new tests cover format-1–6 migration, strict source/stage validation, waking dates and offsets, missing/partial stages, awake time and DST elapsed time, deduplication, reviewed source corrections and older revisions, manual-field preservation, travel fallback retention, naps/overlaps, removal/deletion Undo with independent copies, encrypted round-trip/format-6 restore, filtered CSV/PDF provenance and oversized-import rejection before mutation. Existing manual sleep, severity, medication and export tests remain passing.
- Final production web, Android Hermes and iOS Hermes exports passed. Web bundle: `index-c0025614a397fdffbd08562f9e2cd8cf.js`; Android: `index-87780c4fc7f3e27f03d02e8743b106f2.hbc`; iOS: `index-dcb3465fe77160753a6191cc1e856239.hbc`; offline cache: `e6259bb2da1b4e7b`. iOS is a bundle check only; it has no native HealthKit connection. The existing pnpm store-location workaround `--config.verify-deps-before-run=false` was used without skipping TypeScript, tests or builds.
- Browser QA used fictional sessions only at isolated `127.0.0.1:4182`; the user's port-4173 journal was not accessed. Verified explicit source selection/review, cancel without importing, import alongside unchanged manual 7 h 30 min / Good / 1 waking, repeat import showing Already imported with no duplicate action, and a second session with no stages remaining unknown. Leaving/reopening cleared unimported candidates. The native bridge is bypassed in sample mode.
- History distinguished the two imported sessions from manual duration counts, showed the imported-only date and opened the right day's entry. Confirmed removal retained manual values; Undo restored the source copy. Inspected the review at 393 × 852, narrow 320 × 740 and dark desktop 1280 × 720; narrow/desktop document widths matched the viewports without horizontal overflow. The review uses a dedicated view with explicit Import/Cancel and the existing save status.
- A Sleep-only PDF for October 9–10 contained separate manual values, imported source provenance and unknown-stage wording. The downloaded fictional PDF was rendered with Poppler and visually inspected: the one-page output was readable without clipped content. Text assertions confirmed both fictional record identities, recorded 450-minute asleep stages for the complete example, and unknown total sleep for the stage-free session. No PDF renderer changes were needed.
- After stopping the isolated server, a fresh browser tab loaded the cached app and imported a fictional session offline; reviewing it again showed Already imported. Final online/offline logs contained no captured warnings or errors. Sample mode was exited, both temporary tabs closed and the viewport override reset. The isolated server remains stopped.
- The standalone ARM64 Android APK built successfully, passed signature verification and 16 KB alignment, and retained the existing preview signing identity. Verified package `com.liambic.cycletracker.preview`, version **0.17.0**, code **20**, minimum API **26**, target API 36, `allowBackup: false`, no debuggable flag, testing screenshots enabled, and a **4,829,852-byte** embedded Hermes program. The minimum increases from 24 for the Health Connect SDK; Health Connect itself requires a supported Android 9+ phone.
- Manifest comparison against 0.16.0 found exactly one additional uses-permission: **`android.permission.health.READ_SLEEP`**. The private permission activity and public static rationale/Android-14 permission-usage alias were present. The native module compiles against stable Health Connect 1.1.0. Source inspection establishes bounded paginated reads, pre/post-read grant checks and lifecycle invalidation; it does not establish actual OS behavior or device compatibility. Native denial/cancellation, background/lock handling, revocation, source metadata, offline reads, accessibility and interrupted permission flows remain phone checks.
- Formatting and Git whitespace checks passed. Application sources matched the native build cache; no application code changed after final builds. Journal content is now **format 7** and preserves formats 1–6 through migration. New backups require **0.17.0 or later**; encryption, passphrases and biometric keys are unchanged. Store publication, a complete public privacy policy and Play health-data declarations/review remain release work.

APK outputs, fictional PDF/render and signing material remain outside Git. The committed screenshot below contains only the explicitly fictional sample provider and simulated tracker.

- File: `artifacts/android/cycle-tracker-preview-0.17.0-arm64-v8a.apk`.
- Size: **60,572,774 bytes**.
- APK SHA-256: `6ce80aaf2626645377e2dca8b902304bd535fcdd17b002cb31f025c6008c98e6`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Imported sleep review using fictional sessions](screenshots/wearable-sleep-review-mobile.png)

## 0.16.0 manual sleep details and history — October 10, 2026

The owner reported “Phone tests passed. Keep going.” after 0.15.0. Recorded as an owner-reported pass in the established Pixel 7 / Android 17 and Galaxy Z Flip5 testing context, without a per-device breakdown, individual results, Flip5 OS details or timings. During this slice the owner requested wearable sleep support and selected **Fitbit first**. The [next integration plan](wearable-sleep.md) uses Android Health Connect; this build implements manual sleep only and requests no wearable permissions.

- `pnpm check`: TypeScript and all **160 tests** passed. Nine new tests cover actual format-1–5 entries without sleep, preservation of prior observations/ratings/medications, strict schema and numeric-form validation, optional/zero/partial values, sleep-only entry retention and clearing, independent deletion/Undo snapshots, encrypted round-trip and format-5 restore, inclusive date/history boundaries, unknown/future exclusion, CSV units/zero/blank values and selected report sections/date filtering. Existing sexual-field export combinations were updated for the additional CSV columns and remain passing.
- Production web, Android Hermes and iOS Hermes exports passed. Final web bundle: `index-1c4b55b515f223b044e407f2e79748f0.js`; offline cache: `3f571bd5a139283a`. iOS remains a bundle check, not a native iOS build or device result. The pnpm helper used the existing `--config.verify-deps-before-run=false` workaround for its store-location mismatch; TypeScript/tests/builds were not skipped.
- Browser QA used fictional sample data only on isolated `127.0.0.1:4181`; the user's port-4173 storage was not accessed. Verified clearing the draft then cancelling retains saved values; 25 hours and 60 minutes reject without saving; a valid save updates the summary; quality-only and zero-duration/zero-wakings records persist within the demo session without inferred flow. Navigating to another date showed independent records.
- History showed four recorded dates with three durations, including quality-only and explicit-zero examples. Missing-day counts matched 26/86/361 for 30/90/365 days. Dated rows opened the correct entry with saved fields intact. Inspected the form/history at 393 × 852, narrow form at 320 × 740, and desktop dark-mode form at 1280 × 720. Document widths matched the narrow/desktop viewports without horizontal overflow. Keyboard Tab moved from Sleep hours to Sleep minutes.
- A Sleep-only doctor-summary preview included October 7–10 and preserved the partial/zero examples while excluding unrelated sections. The exported one-page fictional PDF was downloaded, rendered with Poppler and visually inspected: all dates, values, explanatory text, headings and footer were legible without clipping. PDF renderer changes were unnecessary.
- With the isolated server stopped and the online QA tab closed, a new tab loaded the cached app. Editing sleep to 8 h 30 min and opening the updated history row worked offline. Final online/offline logs contained no captured warnings or errors. Sample mode was exited, both QA tabs closed and the viewport override reset; the test server remains stopped.
- Standalone ARM64 APK built successfully and passed signature verification and 16 KB alignment. Verified package `com.liambic.cycletracker.preview`, version **0.16.0**, code **19**, minimum API 24, target API 36, `allowBackup: false`, no debuggable flag, unchanged permissions and signing identity. Embedded configuration enables testing screenshots; the packaged Hermes program is **4,795,288 bytes**. Application sources matched the build cache after formatting; no application code changed after verified builds.
- Formatting and Git whitespace checks passed. Journal content is now format **6**, formats 1–5 migrate, and new backups need 0.16.0 or later. The encryption envelope/passphrase/biometric key remain unchanged. Saved-journal update/restart/restore, native keyboards/accessibility/folding, biometric/photo/reminder regression and native PDF sharing are the [new phone checks](android-testing.md#0160-manual-sleep-details-and-history), not independently observed results for this build.

APK/build outputs, exported fictional PDF, rendered PDF image and signing material remain outside Git. The two committed browser screenshots contain fictional sample data only. The entry screenshot shows an unsaved draft used for layout inspection; it was cancelled after capture.

- File: `artifacts/android/cycle-tracker-preview-0.16.0-arm64-v8a.apk`.
- Size: **59,057,930 bytes**.
- APK SHA-256: `05efcc428ac9edd189b9eea31683f6d20f6eef3260661f17a7f0f8eb8881c2f9`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Sleep form on a phone-sized browser](screenshots/sleep-entry-mobile.png)

![Sleep history with partial and zero records](screenshots/sleep-history-mobile.png)

## 0.15.0 symptom severity and dated history — October 10, 2026

The owner reported “Phone test passed. Move on” after 0.14.0. Recorded as an owner-reported pass in the established Pixel 7 / Android 17 and Galaxy Z Flip5 testing context, without a per-device breakdown, individual checklist results, Flip5 OS details or timings. This closes the prior photo slice's reported phone check and authorizes continued development. The original brief and ten comments were reread; this slice addresses optional symptom severity and cramp severity history. It introduces functional controls within the existing design, with no new appearance options or layout direction.

- `pnpm check`: TypeScript and all **151 tests** passed. Eight new tests cover actual formats 1–4 without rating fields, preservation of medication/dose/cramp records, strict rating validation, 0 versus unknown, clearing/removal/re-addition, independent deletion/Undo snapshots, encrypted round-trip/legacy restore, inclusive history/date boundaries, future exclusion, custom/hidden category retention and CSV quoting/formula protection. Existing report tests now verify severity stays within selected symptom/mood sections and dates; all 16 sexual-field CSV combinations remain covered after the added column.
- Production web, Android Hermes and iOS Hermes exports passed. Final web bundle: `index-7265486d77550cb8bb62b3b606cc5af3.js`; offline cache: `761b8b898f4d6423`. iOS remains a JavaScript bundle check, not a native build or hardware validation. The existing pnpm helper used `--config.verify-deps-before-run=false` for its store-location mismatch; tests and builds were not skipped.
- Formatting and Git whitespace checks passed. No application code changed after the verified production/native builds.
- Browser QA used only fictional sample records on isolated `127.0.0.1:4180`; the user's port-4173 journal was not accessed. Verified rating 0/5/10, clearing while retaining a symptom, removal/re-addition without restoring the old rating, independent symptom values, and shared cramps values in both controls. Fresh sample entry after exit had its original values.
- History checks covered all three ranges, search, explicit zero, unrated logs, fixed-scale bars and dated row navigation. An October 1 Fatigue row opened the October 1 entry with its original 2/10 rating. Counts matched the sample records and omitted days stayed unknown.
- Inspected 393 × 852 and 320 × 740 phone layouts, plus 1280 × 720 desktop dark mode. Controls wrapped without document overflow; document dimensions matched each viewport. Keyboard Tab moved from one labeled severity number to the next. Native TalkBack, larger system text, folding and Android Back remain device checks.
- Doctor-summary preview correctly included dated cramps/fatigue ratings and an explicit Bloating 0/10, with an unrated Anxiety label only. Export succeeded and the downloaded one-page fictional PDF was rendered with Poppler and visually inspected: all selected text, values, headings and footer were legible without clipping. The automation download-event listener timed out, but the app showed success and the actual named file in Downloads was independently inspected. No report-renderer changes were needed.
- With the isolated server stopped, a new tab loaded the cached app. Severity editing and updated history values worked offline. Final online/offline browser logs contained no captured warnings or errors. Sample mode was exited, both QA tabs were closed and the viewport override reset; the test server remains stopped.
- Standalone ARM64 APK built successfully and passed signature verification and 16 KB alignment. Verified package `com.liambic.cycletracker.preview`, version **0.15.0**, code **18**, minimum API 24, target API 36, `allowBackup: false`, no debuggable flag, unchanged permissions and signing identity. Embedded configuration enables testing screenshots; the packaged Hermes program is **4,784,792 bytes**.
- Journal content is now format **5**; older backups migrate and new backups need 0.15.0 or later. The encryption envelope/passphrase/biometric key remain unchanged. Actual update-in-place retention, saved-journal restart/restore, native accessibility and existing photo/reminder/biometric regressions are the [new phone checks](android-testing.md#0150-symptom-severity-and-dated-history), not claimed as independently observed here.

Build artifacts, exported fictional PDF, rendered QA images and signing material remain outside Git. The two committed UI screenshots contain fictional sample data only.

- File: `artifacts/android/cycle-tracker-preview-0.15.0-arm64-v8a.apk`.
- Size: **59,047,434 bytes**.
- APK SHA-256: `01891fbb334c6543fa83b074a6efeac8b3020b92cf67dca6f9bae1228542b8c1`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Optional symptom ratings on a phone-sized browser](screenshots/symptom-severity-mobile.png)

![Dated severity bars on a phone-sized browser](screenshots/symptom-history-mobile.png)

## 0.14.0 personal-photo backgrounds — October 10, 2026

The owner reported “Phone validations pass. Let's move forward” following 0.13.0. Recorded as an owner-reported phone-validation pass in the established Pixel 7 / Android 17 and Galaxy Z Flip5 context; individual checklist results, Flip5 OS details and timing measurements were not supplied. This authorizes the next approved appearance slice. The original proposal already covered choosing, previewing, applying, replacing and removing a personal image; no new layout direction was introduced.

- `pnpm check`: TypeScript and all **143 tests** passed. Eleven new tests cover PNG metadata/alpha preservation, JPEG metadata/multiple scans, malformed and bounded image inputs, exact base64 encoding, encryption with an independently derived key/fresh nonces, tampering/foreign keys, read/write/removal failures, replacement/reload, sample isolation, lock during reads/writes, and deletion ordered after pending saves. Existing journal/export tests remain green; journal content is still format 4.
- Formatting and Git whitespace checks passed. Final web, Android Hermes and iOS Hermes exports passed, using the existing pnpm-helper configuration and required Windows compiler execution access. The iOS result is a JavaScript bundle check, not a native iOS device build. Final web bundle: `index-715fccb8dd36b5004649799b19f543ad.js`; offline cache: `795acbaf374f4902`.
- Browser QA used only fictional sample data on isolated `127.0.0.1:4179`, synthetic PNG/JPEG fixtures, and an approved repository artwork file selected through the personal-file flow. The user's port-4173 journal was not accessed. Verified preview-before-apply, JPEG EXIF rotation (600 × 400 source displayed as 400 × 600), cancel preview, explicit cancellation while choosing, rejection of invalid/13 MiB files, replacement/removal, reset, switching to built-in artwork and reusing the saved photo, and sample exit with no personal image on the setup screen. System picker dismissal itself still needs device/browser regression; the automation chooser cannot submit an empty file list.
- A textured 1254 × 1254 PNG initially exceeded the storage cap even at 480 pixels. Added a 320-pixel fallback on both platforms; the same file then loaded at 320 × 320 with a 326,458-character data URI, safely under the 512 KiB binary cap. Original built-in artwork remains unchanged. Native and web builds were regenerated after this fix.
- Inspected 393 × 852, 320 × 740 and 1280 × 720 layouts, keyboard focus, light/dark surfaces and controls. Document dimensions matched the viewport with no page overflow. Screenshot below shows a repository artwork file used as a sample personal image, not a user's photo. The personal-photo panel uses the existing cards and approved centered cover behavior.
- After activating the final service worker, stopped the isolated server and opened the cached app. JPEG selection, preparation and Apply still worked; exiting the sample removed its image from the locked/setup screen. No captured browser warnings/errors in final online or offline checks. QA tabs were closed and the viewport override reset; the isolated server remains stopped.
- The final standalone ARM64 APK built successfully and passed signature verification and 16 KB alignment. Verified package `com.liambic.cycletracker.preview`, version **0.14.0**, code **17**, minimum API 24, target API 36, `allowBackup: false` and no debuggable flag. Permissions are unchanged from 0.13.0; the single-file picker adds no new broad library permission. Existing preview signing identity is unchanged. Confirmed the ImageManipulator native module in the APK's DEX, a 4,770,464-byte Hermes program, testing screenshots enabled, and the final native picker source matching the build cache.
- Native temporary-cache paths and orientation-loading code were inspected. Automated tests establish storage/crypto behavior and browser tests establish the web picker path; they do not establish native picker behavior, image orientation, temporary-file cleanup, memory use, TalkBack, folding, biometrics or restart retention for this new build. Those are the [0.14.0 phone checks](android-testing.md#0140-personal-photo-backgrounds). Independent security/accessibility review and native iOS validation remain release work.

Build artifacts, synthetic local QA files and signing material remain excluded from Git.

- File: `artifacts/android/cycle-tracker-preview-0.14.0-arm64-v8a.apk`.
- Size: **59,033,106 bytes**.
- APK SHA-256: `34efeb1eee9cdc7a8548f318d575b5f78d85cd84ff6fee3b3fbf7ea8b9dc6687`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Personal-photo controls on a phone-sized browser](screenshots/personal-photo-mobile.png)

## 0.13.0 approved palettes and backgrounds — October 9, 2026

The owner approved all twelve generated images and six additional named palettes: “Looks good, these are approved.” Preview 0.13.0 implements nine palettes, System/Light/Dark, Plain/Soft wash/twelve bundled images, visibility, reset, and local appearance preferences. The existing navigation/layout remains; personal photos and further layout beautification are later work. This is still a development preview, with no 1.0 readiness claim.

- `pnpm check`: TypeScript and all **132 tests** passed. Eleven appearance tests cover persistence/reload/reset, separation from the encrypted journal key, temporary sample choices, sample entry during initial loading, corrupt/future settings, read/write failure and retry, ordered rapid writes, strict field validation, palette-independent flow colors, text contrast in all nine light/dark palettes, and integrity of all twelve bundled originals. Tested text/surface pairs meet 4.5:1; this is not a complete accessibility audit.
- `pnpm format:check` and Git whitespace checks passed. The local pnpm 11 helper was run with `--config.verify-deps-before-run=false` to avoid its automatic install/store-location mismatch; typechecking, tests and builds themselves were not skipped. Final web, Android Hermes and iOS Hermes exports passed. The initial sandboxed Hermes execution was denied by Windows; the export succeeded with the required execution access. iOS remains a JavaScript bundle check, not a native device build.
- Final web bundle: `index-070f07d47dcb479e7054dfba7e1817d4.js`; offline cache: `fd737d2085a55dc1`. Browser QA used only fictional sample data on isolated `127.0.0.1:4178`. The user's port-4173 journal was not accessed. All nine palette buttons and all twelve named background choices were exercised; every image loaded at its expected 1254 × 1254 intrinsic size.
- Inspected 1280 × 720 desktop, 393 × 852 phone, and 320 × 740 narrow layouts. An initial phone check exposed the image's intrinsic dimensions expanding the document. Explicit container-relative image dimensions and clipping fixed it; final checks found document width/height equal to the viewport, with no page overflow at these sizes. Internal calendar/history scrolling remains intentional.
- Checked Light/Dark/System selection, Plain/Soft wash/artwork, Home/End and arrow-key visibility adjustment (0, 5 and 60 percent), reset, pairing colors with another collection, calendar/day entry/modal, history charts, medication controls, education and experimental-estimate surfaces. Final status text also has opaque backing. Sample exit removes artwork from the lock/setup screen; re-entering starts from device defaults instead of the sample's previous choices. Native system appearance transitions, keyboards, TalkBack and Android Back remain device checks.
- Closed the QA tab to activate the final service worker, stopped the isolated server, and reopened the cached final bundle. All twelve backgrounds loaded and could be selected offline. No captured browser warnings/errors in the final online or offline sessions. Exited the sample, closed QA tabs, reset the viewport, and left the isolated server stopped.
- The final standalone ARM64 APK passed signature verification and 16 KB zip alignment. Verified package `com.liambic.cycletracker.preview`, version **0.13.0**, code **16**, minimum API 24, target API 36, no debuggable flag, and `allowBackup: false`. Embedded configuration has automatic appearance and testing screenshots enabled. The APK contains all twelve 1254 × 1254 background PNGs and a 4,736,056-byte Hermes program.
- Package size increases to **58,736,319 bytes** because the approved masters are bundled unchanged. No image-hosting service is introduced. Native first-use offline loading, theme persistence after restart, Android system appearance, Flip5 folding, larger text/TalkBack, and prior reminder/PDF/biometric/setup regressions remain [device checks](android-testing.md#0130-approved-palettes-and-backgrounds). No new hardware pass is claimed. Journal format, encryption and export formats are unchanged.

Build artifacts and signing material remain excluded from Git. Screenshots contain only the fictional sample journal.

- File: `artifacts/android/cycle-tracker-preview-0.13.0-arm64-v8a.apk`.
- APK SHA-256: `96b63ee0be5ead2412392dc819e181edadc81393028e08afc61dddd509f4c8a3`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Buttercup Morning phone calendar](screenshots/appearance-light-mobile.png)

![Approved lavender gallery on a phone](screenshots/appearance-gallery-mobile.png)

![Silver Moon desktop calendar in dark mode](screenshots/appearance-dark-desktop.png)

## 0.12.0 experimental period-start estimates — October 9, 2026

The owner approved continuing after 0.11.0. This slice adds an explicitly experimental, session-opt-in calculation from recorded starts, with context/completeness review, unavailable states, historical spread, and chronological earlier-entry checks. It does not establish clinical accuracy or finish all prediction work. Beautification/themes/backgrounds are next as an independent development slice.

- `pnpm check`: TypeScript and all **121 tests** passed. Fourteen new tests cover opt-in and all withholding contexts, exact start-to-start arithmetic, minimum history, recency boundary and latest-window selection, unusual intervals without trimming, variability and poor fit, future starts, expiry without roll-forward, start edits/removal, no target/future leakage, matching comparison folds and withheld folds, malformed inputs, leap/DST/calendar limits, sensitive-field independence, unchanged journal/CSV serialization, and the expanded fictional sample. An initial manually calculated expected test error was corrected from 2/3 to 1 day; the full suite passed afterward.
- `pnpm validate:estimates` produced the eight reproducible synthetic scenarios and comparison table in [the method record](period-estimates.md). Results include poor performance on trends and surprise gaps, plus complete withholding for one highly variable scenario. These test candidate calculation behavior, not clinical accuracy or full-policy population performance. The live earlier-entry check is also small-sample/retrospective. External-data and independent clinical/editorial validation remain pending.
- Final web, Android Hermes, and iOS Hermes exports passed. The final web bundle is `index-861feb7233c24a88acfde1765c4e5b4d.js`; offline cache `84ddb38277f39e22`. The final builds include a singular/plural copy correction. The only subsequent source adjustment was formatter whitespace. iOS remains a bundle check only. Formatting and Git whitespace checks passed.
- Browser QA used fictional data on isolated `127.0.0.1:4176`; no records on port 4173 were accessed. In sample mode, confirmed off-by-default, context and completeness gates, all four withholding choices, cleared confirmation after changing context, and the expected October 29 estimate anchored to September 29 with an October 28–29 historical spread. The sample's three earlier checks showed median/mean error 0.7 days, last-interval error 1.0, fixed-28 error 1.3, and 3/3 within the earlier spread.
- Confirmed Back to calendar and switching primary tabs discard answers; Log today exits into Day view. Turning estimates off and on resets context to unknown and removes confirmation. Opened calculation details; contributing intervals, baseline explanations, and all three holdout rows are accessible. Inspected 393 × 852, 320 × 740, and 1280 × 720 layouts and keyboard focus. These are browser observations, not TalkBack or native font-scaling/folding results.
- Unlocked the existing fictional format-4 vault with its original passphrase. Earlier note, two product records, clot/flooding summary, and three dose records remained. Its lack of period starts produced the seven-start requirement and 0/0 historical checks, with no date estimate even after session confirmation. No records were edited by these checks.
- After activating the updated service worker by closing the QA tab, stopped the isolated server and reloaded the final bundle. Sample mode, gates, estimate, and reset behavior worked offline. No captured errors or warnings in the final QA sessions. Exited sample mode, left the saved vault locked, closed the QA tabs, reset viewport, and stopped the isolated server.
- The standalone ARM64 release APK built successfully, passed signature verification and 16 KB zip alignment, and contains the unchanged preview signing certificate. Verified `com.liambic.cycletracker.preview`, version **0.12.0**, code **15**, minimum API 24, target API 36, notification/biometric permissions, `allowBackup: false`, no debuggable flag, and testing screenshots enabled. Embedded Hermes program: 4,701,008 bytes.
- Native update retention, Android Back, first-use airplane-mode calculation, TalkBack/large text/Flip5 folding, plus earlier reminder delivery, PDF sharing, and Flip5 setup checks remain in [the device guide](android-testing.md#0120-experimental-period-estimates). No new hardware pass is claimed. Journal format 4, encryption, passphrase, biometric credentials, and exports remain unchanged; review answers and estimates are never persisted.

Build artifacts and signing credentials remain outside Git. Screenshots show fictional sample data only.

- File: `artifacts/android/cycle-tracker-preview-0.12.0-arm64-v8a.apk` (33,474,890 bytes; excluded from Git).
- APK SHA-256: `d61a0e9774cf79ee6742357d5883675c91e86d4da574a139f7af1c7cfd0e24a3`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Experimental sample estimate and its limits in the phone-size browser](screenshots/period-estimate-mobile.jpg)

![Earlier-entry checks and method comparisons on desktop](screenshots/period-estimate-desktop.jpg)

## 0.11.0 recorded cycle context and education — October 9, 2026

The owner requested continued preview development. This implements the educational portion of milestone 5: recorded daily context and nine manually browsable topics. Personal period/ovulation predictions remain separate upcoming work, and 1.0 still requires an explicit readiness decision.

- `pnpm check`: TypeScript and all **107 tests** passed. Nine new tests cover missing starts, historical start boundaries and inclusive counts, leap/DST arithmetic, long gaps and sensitive-field exclusion, future imported entries, all recorded flow choices versus unknown, clearing a start without losing other fields, perimenopause filtering, and static source-link completeness. Symptoms and elapsed time never establish a personal phase. The only subsequent code change clarified the settings description; final production exports include it.
- Final production web, Android Hermes, and iOS Hermes exports passed. The final web bundle is `index-d3cea291627ab128dbb746800494edab.js`, and the offline cache version is `96c62905b7ced2ba`. iOS remains a bundle check only. Formatting and Git whitespace checks passed.
- Browser QA used fictional records on isolated `127.0.0.1:4176`, without accessing user storage on port 4173. Verified full calendar context, Month-view sheet and Day-view return paths, preserved selected dates, sample recorded cycle day 11 / elapsed 10, a past explicit No-flow day, a future date with no projected cycle day, and the existing fictional vault's no-start/unknown-flow state. Earlier notes, product/observation summaries, and three dose records remained available after unlocking.
- Browsed all nine topics and their headings; checked first/last navigation boundaries and selected-topic state. Turning off perimenopause visibility in sample mode left eight topics and retained the general medication topic. Inspected 393 × 852, 320 × 740, and 1280 × 720 layouts, including the longer hormonal-medicines card, wrapped controls, readable sources, and keyboard focus on a source link. These are browser checks, not native font-scaling or screen-reader validation.
- The NHS PMS link opened the exact public URL without query parameters in a separate tab. The bundled copy was checked against the seven official sources listed in [the education notes](cycle-education.md); this is developer source checking, not independent clinical approval. No journal data selects topics or enters source URLs.
- Stopped the isolated server and reloaded the final bundle, unlocked the existing fictional journal, and browsed context and education successfully. An initial offline reload used the previous service worker while an old tab remained open; loading online and closing all app tabs allowed the waiting update to activate. The final offline pass retained the new bundle and preview 0.11.0. This normal browser-update step is now documented in the README. No captured errors or warnings occurred in the final QA tab.
- The standalone ARM64 release APK passed signature verification and 16 KB zip alignment. Verified `com.liambic.cycletracker.preview`, version **0.11.0**, code **14**, minimum API 24, target API 36, notification/biometric permissions, `allowBackup: false`, and no debuggable flag. Embedded configuration keeps testing screenshots enabled; the Hermes program is 4,685,988 bytes.
- Real-phone update retention, context navigation/Android Back, airplane-mode reading and source return, TalkBack/large text/Flip5 folding, plus earlier reminder delivery, PDF sharing, and Flip5 setup checks remain in [the device guide](android-testing.md#0110-daily-context-and-education). No new hardware pass is claimed. Journal format 4, encrypted envelope, passphrase, and biometric credentials remain unchanged.

The fictional vault was left locked, the temporary tabs closed, viewport reset, and isolated server stopped. Build outputs and signing material remain outside Git. Screenshots contain only the fictional sample journal.

- File: `artifacts/android/cycle-tracker-preview-0.11.0-arm64-v8a.apk` (33,459,870 bytes; excluded from Git).
- APK SHA-256: `a1426dfd3b717c1c367f50052e46abf5b5eb930c62aeadb3058ea21c7a3d3eba`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Recorded daily context in the phone-size browser](screenshots/cycle-context-mobile.jpg)

![General education and source links on desktop](screenshots/cycle-context-desktop.jpg)

## 0.10.0 doctor summaries and PDFs — October 9, 2026

The owner approved continuing preview development after confirming that the next milestone would not trigger 1.0. This slice implements the source document's configurable doctor report request. Release readiness remains a separate explicit decision, and beautification/themes/backgrounds remain on the roadmap.

- `pnpm check`: TypeScript and all **98 tests** passed. Thirteen report tests cover fresh privacy defaults, valid/bounded dates and strict section choices, in-range cycle boundaries, unknown flow versus No, mood/symptom separation and zero severity, all 16 sexual-field combinations and excluded-only dates, overlapping medication versions and note controls, historical dose snapshots, filtered snapshot independence, report size limits, actual-font pagination and long tokens, real PDF parsing and absence of active content, and unsupported glyph errors without journal changes.
- Production web, Android Hermes, and iOS Hermes exports passed. Initial browser execution caught a `tslib` 1.x export-wrapper interoperability error despite successful builds/tests. Added a scoped Metro resolver fallback and copied that configuration into the native build cache; rebuilt all platforms. The final browser bundle is `index-ef568f7ef21972b6eac8a4f1757c6632.js`. No new captured console errors occurred after that fix. iOS is a bundle check only.
- Browser QA at isolated `127.0.0.1:4176` unlocked the existing fictional format-4 journal. Verified mobile 393 × 852 and desktop 1280 × 720 layouts, initial notes/sexual-health exclusions, rejection of a reversed range, report preview, independent Libido inclusion preserving None/High, and resetting report choices by leaving/reopening. The original journal remained available with its schedules, products, observations, notes, and dose records. No user records from port 4173 were accessed.
- Actual browser downloads were parsed with pypdf: a default two-page PDF (21,997 bytes) and a Libido-enabled three-page PDF (22,712 bytes). Both preserved product quantities/amounts, Flooding No, Taken late/Skipped/as-needed outcomes, and unknown actual time. Excluded notes, activity/orgasm values, and the future medication dose change were absent; only the opted-in PDF contained Libido/None/High. Rendered and visually inspected all five pages for wrapping, spacing, footer numbers, and clipping. A separate browser sample export identified fictional data on every page.
- Generated an additional six-page stress report using the app renderer and fictional sample data with accented text, blank lines, and long unbroken notes. Rendered and visually inspected every page; no clipping or overlaps. Automated checks bound every rendered line and confirmed Letter page size, embedded fonts, no JavaScript/attachments/actions, and readable unencrypted output. PDFs are not yet tagged; broader script/emoji support and accessibility review remain pending.
- A native ARM64 release APK built and passed signature verification and 16 KB zip alignment. Verified `com.liambic.cycletracker.preview`, version **0.10.0**, code **13**, minimum API 24, target API 36, notification/biometric permissions, `allowBackup: false`, and no debuggable flag. Embedded configuration keeps testing screenshots enabled. The Hermes program is 4,671,564 bytes; both regular (569,208 bytes) and bold (575,740 bytes) TTF fonts are present in the APK.
- Phone export/share/cancel behavior, first export offline, cache cleanup after native process termination, TalkBack/large text/folding, update retention, reminder delivery, and earlier Flip5 creation regressions remain in [the device guide](android-testing.md#0100-doctor-summaries-and-pdf-export). No new hardware test pass is claimed. Journal format 4 and the encrypted envelope/passphrase/biometric credentials remain unchanged.

Build outputs, test PDFs, and signing material stay outside Git. The test vault was locked after QA; the temporary browser tab and isolated server were closed and viewport reset.

- File: `artifacts/android/cycle-tracker-preview-0.10.0-arm64-v8a.apk` (33,445,446 bytes; excluded from Git).
- APK SHA-256: `e7ffb1f905f112c2c38b1029257dbed197b01fb3f50ef776fa97602ef40c9473`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Report date choices in the phone-size browser](screenshots/report-options-mobile.jpg)

![Doctor summary preview with fictional sample records](screenshots/report-preview-desktop.jpg)

## 0.9.0 medication reminders — October 9, 2026

The owner requested completing medication reminders and explicitly tracking beautification, background images, and color themes from the source document. Reminder implementation is complete for this preview; actual phone delivery is still unverified. The appearance work is now a dedicated roadmap section tied to screenshot 6 / comment `AAACIGIsKnU`, not a claim of implemented customization.

- Final `pnpm check`: strict TypeScript and all **85 tests** passed. Nineteen reminder tests cover opt-in/privacy, future-only scheduling, daily/weekday/on-off/placebo/PRN/pause behavior, dated changes, recorded-dose suppression and restoration, shared timestamps, queue bounds, DST gaps/overlaps, time-zone changes, permission denial/revocation, durable device preferences, schedule replacement, serialized cancellation, vault replacement/corrupt preferences, native/storage failures, test delivery requests, browser isolation, and rearming stable identifiers after a force-stop. These use a fake native backend and do not establish OS delivery.
- Final `pnpm build:all`: web, Android Hermes, and iOS Hermes exports passed. The final save-failure guard is included: automatic refresh requires the current revision to have saved, and a failed save cannot trigger reminder scheduling through an error-recovery path. iOS remains a bundle check, not a native build/device result.
- Browser QA used only the existing fictional journal on isolated `127.0.0.1:4176`. Inspected 393 × 852 and 1280 × 720 layouts, reminder explanation, accessible medication-specific switches (disabled in a browser), and preview 0.9.0. No notification prompt or native test controls appeared. Existing three medication definitions, future schedule version, product/bleeding observations, sexual-health summary, note, and Taken late/Skipped/as-needed dose records remained available.
- Locked and reloaded the final production export, confirmed the final script bundle in the page DOM, and unlocked the fictional journal successfully. Sample mode retained its own definitions and disabled reminder switches. No captured browser console errors. Left the vault locked, closed the QA tab, reset the viewport, and stopped the isolated server. User storage on port 4173 was not used. Screenshots below show browser layout only; they are not evidence of native permission UI or notification delivery.
- Formatting and diff whitespace checks passed. No real records, exported journals, signing credentials, build cache, or APKs enter Git. Journal format 4, encrypted envelope, passphrase, and biometric key remain unchanged. Device reminder opt-ins are not exported and reset on restore.
- Native permission prompts and channel blocking, actual test/dose delivery and delays, locked/terminated/reboot behavior, cancellation, timezone travel, update retention, backup replacement/deletion, TalkBack/large text, and Flip5 folding remain [0.9.0 hardware checks](android-testing.md#090-medication-reminders). Earlier Flip5 setup/screenshot/passphrase checks also remain pending. No new owner hardware pass was supplied.

The Android queue is intentionally inexact on Android 12+ without special alarm access; battery/notification settings can delay alerts. Both native platforms use a bounded 30-day / 60-dose-time queue plus a refresh notice and optional test. The visible renewal deadline requires unlocking to continue reminders; this preview does not promise indefinite scheduling while the journal remains locked.

The final standalone ARM64 release APK built successfully and passed signature verification and 16 KB zip alignment. Package `com.liambic.cycletracker.preview`, version **0.9.0**, code **12**, minimum API 24, target API 36, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `USE_BIOMETRIC`, native notification receiver, `allowBackup: false`, and no debuggable flag were verified. No `SCHEDULE_EXACT_ALARM` permission is declared. Embedded configuration confirms preview screenshots remain enabled; the Hermes program is 3,292,428 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.9.0-arm64-v8a.apk` (31,497,314 bytes; excluded from Git).
- APK SHA-256: `d5a5c474f388ec9fc8aba91da2f4257113dafee0eb39851984e2b7cafa497dd6`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Medication reminder control in the phone-size browser layout](screenshots/reminders-mobile.jpg)

![Private-reminder explanation in the desktop browser](screenshots/reminders-desktop.jpg)

## 0.8.0 medication schedules and dose records — October 9, 2026

The owner requested moving to the next milestone after 0.7.0. This implements the medication recording foundation: definitions, daily/weekday/on-off/as-needed schedules, optional user-entered placebo labels, dated changes and pauses, daily outcomes and notes, and complete backups/exports. Notifications and doctor PDFs remain separate planned work. This request does not supply a new hardware test result.

- `pnpm check`: strict TypeScript and all **66 tests** passed. Eleven new tests cover version 1–3 migration, bounded/strict schedule validation, identity/time/date errors, daily/weekday/start/pause boundaries, on/off repetition across leap days and DST, optional off-day labels, immutable dated changes, protection of existing dose records, duplicate/stale/future dose rejection, overnight actual dates, independent as-needed events, outcome validation, deletion/Undo, encrypted snapshots, and readable export completeness/formula escaping. The final compatibility adjustment to plan lookup passed the focused eleven-test suite; the final dose-card layout passed TypeScript.
- Final `pnpm build:all` passed for web, Android Hermes, and iOS Hermes. The Android preview APK was rebuilt after the final readability changes. iOS remains a bundle check only; no IPA/device run is claimed. Formatting and Git whitespace checks passed.
- Browser QA used isolated `127.0.0.1:4176` with a previously saved fictional version 3 vault. It opened with the existing passphrase and an empty medication list. Earlier note, products, bleeding observations, and sexual-health records remained. In the 393 × 852 layout, added a backdated fictional daily supplement with two times; `25:00` was rejected, valid times saved, and a canceled named draft added nothing. Added a separate as-needed definition.
- In phone Day view and the Month-view sheet, a new dose had no status selected; Save rejected it until an outcome was chosen. Recorded a Taken dose with time and note, edited it to Taken late, canceled removal, then removed and restored it with Undo. It appeared once, and the scheduled slot returned only while it was removed. Added a Skipped dose without actual amount/time and an as-needed Taken record with unknown time and reason. Final cards separate status, planned amount, recorded amount/date/time, and note for scanning.
- After dose records existed, a schedule change suggested the following day. Trying the recorded date was rejected. A later dose-label change saved while today's label and snapshots stayed unchanged; history displayed both dated versions. Added a fictional two-on/one-off pack with an explicit placebo label. October 9 displayed its off-day label; October 8 displayed its on-day label. This is fictional schedule-entry QA, not a dosing recommendation.
- Inspected the medication tab and daily side panel at 1280 × 720. Locked, reloaded, and unlocked the final build: definitions, future change, selected date, and all three recorded dose outcomes persisted with earlier journal fields. The separate sample journal showed its own two fictional definitions, with no QA-vault entries. No captured browser console errors. Exited sample mode, left the vault locked, closed the QA tab, reset the viewport, and stopped the isolated server. User storage on port 4173 was not used.
- Inspected actual downloaded CSVs: daily export included complete Taken late/Skipped/as-needed records and notes, did not manufacture missed-dose rows, preserved product records, and left sexual-health columns off. The separate schedule CSV included all four plan versions, the future transition boundary, on/off/placebo label, times, and notes. Downloaded an encrypted backup through the UI and decrypted it with the fictional test passphrase in a local verification script: content version 4, three medications, the dated change, three dose records, older products, and excluded-from-CSV sexual-health data all survived. No export, passphrase, or decrypted journal was committed.
- Native update retention, keyboard/TalkBack/large text, fold/rotation, sharing/restore, and biometric behavior remain [0.8.0 device checks](android-testing.md#080-medication-schedules-and-dose-records). Earlier Flip5 creation and screenshot/eye-control retests remain pending. No notification delivery was tested because this version does not implement reminders.

The final standalone ARM64 release APK passed signature verification and 16 KB zip alignment. Package identity is `com.liambic.cycletracker.preview`, version **0.8.0**, version code **11**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. Embedded configuration confirms testing screenshots remain enabled. The bundled Hermes program is 3,186,464 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.8.0-arm64-v8a.apk` (29,990,898 bytes; excluded from Git).
- APK SHA-256: `884b7f91246bd8e93854ea0926c0b86c0a3d38b5074b22a0069722826095816e`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Medication tab with a fictional routine](screenshots/medications-mobile.jpg)

![Recorded dose in the phone daily sheet](screenshots/dose-log-mobile.jpg)

![Medication plans and a future change on desktop](screenshots/medications-desktop.jpg)

## 0.7.0 flooding explanation and sexual-health records — October 9, 2026

The owner requested adding the approved flooding definition and moving to the next development step. This preview adds the visible definition, optional independent sexual-health fields, and individual CSV inclusion choices. It does not record a new device test pass. Medication/supplement definitions, schedules, and dose logging are next; PDF report configuration remains later work.

- `pnpm check`: strict TypeScript and all **55 tests** passed. Seven new tests cover version 1/2 migration, malformed and future-version rejection, explicit No/None versus unlogged values, independent clearing and lack of flow/cycle inference, immutable deletion/Undo, encrypted full-data round trips, all 16 CSV inclusion combinations, excluded-only date omission, formula-prefix neutralization, and the intentional inclusion of free-text notes/symptoms. Existing biometric, key-derivation, persistence, product, symptom, and history tests still pass.
- `pnpm build:all`: web, Android Hermes, and iOS Hermes production exports passed. The iOS result is a bundle check only. The standalone Android ARM64 release APK also built successfully.
- Browser QA used isolated `127.0.0.1:4176` and only fictional records. The existing version 2 QA vault opened with its original passphrase, note, two product records, Clots Yes, and Flooding No intact. All four new fields initially showed Not logged. At 393 × 852, inspected the visible flooding definition and optional editor in Month view's sheet. Recorded Yes/Gentle/No/High; clearing only intensity retained the other three. The daily summary displayed only that details were logged.
- Added a separate libido-only date with explicit None. Inspected the default export screen, enabled only Libido, canceled, and reopened: all four switches reset off. Two actual downloaded CSVs were inspected. The default retained the original eleven columns and omitted the libido-only date. The Libido-only export appended just that column, included the extra date with None, retained High on the other date, and left unlogged libido blank. Original note and product records were unchanged. The browser download-event listener timed out, but the downloads completed; the resulting local files were read directly to verify their contents.
- Locked, reloaded, and unlocked the fictional journal. Activity Yes, intensity unlogged, orgasm No, libido High, the separate None-only date, old notes/products, and selected date persisted. Inspected phone Day view and wrapped choices, plus the desktop side panel at 1280 × 720. No captured browser console errors. Locked the fictional vault, closed the QA tab, reset the viewport, and stopped the isolated server afterward. User storage on port 4173 was not used.
- Encrypted migration/round-trip fidelity and complete Undo were exercised in domain/storage tests. Native file sharing and backup transfer, TalkBack, large text, keyboard, folding, rotation, and biometric regression remain [0.7.0 device checks](android-testing.md#070-flooding-explanation-and-sexual-health-records). The earlier Flip5 setup retest remains pending.
- Content version 3 accepts versions 1/2 with unlogged defaults. New backups require 0.7.0+; envelope version 1, KDF, passphrase, and biometric key are unchanged. The approved flooding copy is grounded in the NHS sources linked in [architecture notes](architecture.md#flooding-explanation-and-sexual-health-records-070), not an independent clinical review.

APK signature verification and 16 KB zip alignment passed. Package identity is `com.liambic.cycletracker.preview`, version **0.7.0**, version code **10**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. Embedded configuration confirms testing screenshots remain enabled. The bundled Hermes program is 3,149,508 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.7.0-arm64-v8a.apk` (29,953,938 bytes; excluded from Git).
- APK SHA-256: `238e7f0a0914ecbfcc0278a655e464ccff20667d2531d92b14cb957e0d09c757`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Flooding definition above its choices](screenshots/flooding-definition-mobile.jpg)

![Optional sexual-health fields with fictional observations](screenshots/sexual-health-mobile.jpg)

![Separate CSV inclusion choices](screenshots/sexual-health-export-mobile.jpg)

![Sexual-health editor in the desktop side panel](screenshots/sexual-health-desktop.jpg)

## 0.6.0 product records and bleeding observations — October 9, 2026

The owner approved the 0.5.3 layout and explicitly requested continuing. That is authorization to proceed, not another device-specific test report. This slice adds optional product records and daily clot/flooding observations. Sexual-health records and clinical interpretation remain separate later work.

- `pnpm check`: strict TypeScript and all **48 tests** passed. Eight new tests cover legacy migration/defaults, strict record validation and limits, form number/time parsing, explicit No versus unknown observations, independence from flow/cycle markers, immutable edits and duplicate/stale IDs, complete entry deletion/Undo, encrypted round trips with the unchanged envelope/key, and CSV completeness/quoting. Existing biometric, key-derivation, ordered-write, history, and symptom tests still pass.
- `pnpm build:all`: web, Android Hermes, and iOS Hermes production exports passed. The iOS result is a bundle check, not an IPA or device run. The only final code adjustment after browser QA tightened sub-centesimal imported mL rejection; the full test suite and all bundles were rerun afterward.
- Browser QA at isolated `127.0.0.1:4176` opened the previously created 0.5.2/0.5.3 fictional vault. Its note remained, while product records were empty and clot/flooding observations were unlogged. In the 393 × 852 Month-view daily sheet, selected Clots Yes / Flooding No and added a pad change. Zero quantity and `25:00` were rejected without adding a record; quantity 2 / `08:30` saved correctly.
- Added a cup emptying using decimal-comma `12,5` mL and an earlier time; it sorted before the pad. Editing to a later time and 0 mL kept one record and displayed explicit zero. Removal cancellation kept both records; confirming removal exposed Undo, which restored the complete cup record. Canceling an underwear draft added nothing. Resetting an observation to Not logged worked without changing the other details.
- Clearing a logged flow choice retained both product records and observations. Restored the fictional cup amount to 12.5 mL, locked, reloaded, and unlocked: product type/action/count/time/amount, observations, and the original note persisted. Inspected the product form in the 1280 × 720 desktop side panel and records in phone Day view. Moving to the prior day showed a separate empty log and unlogged observations. Added an untimed underwear change there; it displayed **Time not logged**, without inheriting today's time.
- No captured browser console errors. The fictional vault was locked, QA tab closed, viewport reset, and isolated server stopped. Screenshots below contain only invented test data. Whole-entry Undo, encrypted export/import fidelity, and CSV quoting were exercised in domain/storage tests; native sharing, actual backup transfer between phones, TalkBack, fold/rotation, and keyboard behavior remain [device checks](android-testing.md#060-product-records-and-bleeding-observations).
- Journal content is version 2; version 1 imports remain supported and gain unlogged defaults. Older apps reject version 2 instead of dropping the new data. Update a receiving app before restoring a new backup. The vault envelope, key derivation, passphrase, and biometric credential format remain unchanged. The earlier Flip5 creation retest and native screenshot/eye-control checks remain pending.

The standalone ARM64 release APK built successfully. Signature verification and 16 KB zip alignment passed. Package identity is `com.liambic.cycletracker.preview`, version **0.6.0**, version code **9**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. Embedded configuration confirms testing screenshots remain enabled. The bundled Hermes program is 3,141,668 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.6.0-arm64-v8a.apk` (29,946,098 bytes; excluded from Git).
- APK SHA-256: `0675d3756bc5f30612c2cf749afcafcef0aafb39405f055cb1a7684a0624232e`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Optional flow details in the phone sheet](screenshots/flow-details-mobile.jpg)

![Fictional product records, with removal behind their options menus](screenshots/product-log-mobile.jpg)

![Product record form in the desktop side panel](screenshots/product-form-desktop.jpg)

## 0.5.3 entry options and autosave — October 9, 2026

The owner identified the bottom-of-entry Delete button as easy to confuse with Save. Deletion now sits behind **Entry options** beside the date and a separate dated confirmation. **Keep entry** is the prominent confirmation action; destructive controls have red outlines. Undo appears near the date after deletion. The footer explains autosave and displays the actual journal save state, or clearly identifies session-only sample changes. Screenshot availability, passphrase eyes, cryptography, and deletion/Undo storage rules are unchanged.

- Strict TypeScript and all **40 existing tests** passed, including complete-entry deletion/Undo and failed-write recovery. These are the commands from `pnpm check`, run directly after the local pnpm wrapper attempted an unnecessary noninteractive modules refresh. The final accessibility adjustment also passed TypeScript. Web, Android Hermes, and iOS Hermes production exports passed using the installed compiler outside the execution sandbox.
- Browser QA used isolated `127.0.0.1:4176`, fictional sample data, and the previously created fictional QA vault. At 393 × 852, Month view’s daily sheet initially had no visible Delete button. Entry options exposed Delete; Keep entry closed confirmation without changing the selected symptom. Confirming deletion removed the sample entry and immediately offered Undo near the header; Undo restored the symptom. At 1280 × 720, visually checked the same options panel beside the entry date in the desktop side panel.
- An empty saved-journal day had no options control. Entering a fictional note made Entry options available without exposing Delete, and the footer showed **Changes save automatically** / **Saved on this device**. The note survived locking, page reload, and passphrase unlock. Checked the footer in phone Day view; sample mode instead described session-only changes.
- The final web build exposes `aria-expanded=false/true` when toggling options. Opening the symptom browser cleared pending confirmation; returning left options closed. Changing dates also reset confirmation, and empty/future dates had no deletion action. No captured browser console errors. Locked the fictional vault, closed the QA tab, reset the viewport, and stopped the isolated server afterward.
- Actual Android input, TalkBack, large text, fold/reopen, and update retention remain [0.5.3 device checks](android-testing.md#053-entry-options-and-autosave). The earlier Flip5 creation retest and native screenshot/passphrase-eye checks remain pending; this feedback is not a hardware pass.

The final standalone ARM64 release APK built successfully. Signature verification, 16 KB zip alignment, formatting, and Git whitespace checks passed. Package identity remains `com.liambic.cycletracker.preview`, version **0.5.3**, version code **8**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. Embedded configuration confirms testing screenshots remain enabled. The bundled Hermes program is 3,124,060 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.5.3-arm64-v8a.apk` (29,928,486 bytes; excluded from Git).
- APK SHA-256: `ea7fb83e4f3113941dbd7d6cf5a2b297c115dfee4d818b88ef9e16a543729b66`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Entry footer with autosave status and fictional test text](screenshots/entry-autosave-mobile.jpg)

![Deletion available only after opening Entry options](screenshots/entry-options-mobile.jpg)

![Entry options in the desktop side panel](screenshots/entry-options-desktop.jpg)

## 0.5.2 testing screenshots and passphrase visibility — October 9, 2026

At the owner's request, testing previews now allow screenshots, and setup/confirmation/unlock/restore passphrase fields have independent show/hide eye controls. Store/default builds retain capture protection. Android preview Recents secure-window blanking is also off; the existing background overlay and lock remain, and iOS retains its separate app-switcher blur. Settings text reflects the preview behavior. The 0.5.1 native passphrase fix remains included; no Flip5 success report has been received yet.

- `pnpm check`: strict TypeScript and all **40 existing tests** passed. Web, Android Hermes, and iOS Hermes production exports passed. No encryption, vault schema, or biometric changes were made.
- Executed configuration checks for an absent variant, production, and preview, including an incoming extra flag set to true. Only preview retained `allowPreviewScreenshots: true`; default/production explicitly set false. The final APK's embedded `assets/app.config` confirms the preview flag is true and the package is the preview identity.
- At 393 × 852 and 1280 × 720 on isolated `127.0.0.1:4176`, inspected the two setup fields and eye targets. Both start masked. Showing one leaves the other hidden; hiding it and showing confirmation preserves the entered fictional text. The accessibility tree exposes Show/Hide labels and pressed state.
- Created a fictional journal after toggling visibility, then locked it. An incorrect revealed passphrase was rejected and the form returned to a cleared, masked field. Showing/hiding the correct passphrase still unlocked the journal. No captured console errors. The fictional journal was locked, test tab closed, viewport reset, and server stopped. The screenshot below uses test-only text.
- Actual native screenshots, secure-text keyboard/cursor behavior, TalkBack, background reset, restore-field interaction, and biometric regression remain [0.5.2 device checks](android-testing.md#052-screenshots-and-passphrase-controls). Browser tests and configuration inspection do not establish a hardware pass.

The standalone ARM64 release APK built successfully. Signature verification, 16 KB zip alignment, Prettier, and Git whitespace checks passed. The certificate matches previous previews. Package identity is `com.liambic.cycletracker.preview`, version **0.5.2**, version code **7**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. The bundled Hermes program is 3,123,008 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.5.2-arm64-v8a.apk` (29,927,434 bytes; excluded from Git).
- APK SHA-256: `8df5a6aac02a712cd7c66319efee279cde445acbb9dce561daae5be34911200d`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Independent passphrase eye controls with fictional text](screenshots/passphrase-eye-mobile.jpg)

## 0.5.0 Flip5 creation failure / 0.5.1 fix — October 9, 2026

The owner reported **Galaxy Z Flip5, preview 0.5.0, over a minute** on the Create my journal spinner. Android/One UI versions were not supplied. No phone was connected to ADB, so the exact stalled stage and physical-device timing could not be measured. Source inspection identified 600,000 PBKDF2 iterations running in JavaScript as a likely bottleneck; this is an inference, not a captured Flip5 trace.

Preview **0.5.1** uses the Android platform PBKDF2-SHA256 provider on a background worker for API 26+, and Web Crypto in browsers. iOS and Android API 24–25 retain the portable implementation. All paths retain the existing iteration count, UTF-8 semantics, salt/key sizes, encrypted-vault format, and biometric key. Setup reports its current stage and elapsed time for longer operations. Key calculation has a 30-second deadline; late keys are wiped and cannot continue into opening or saving. Storage mutations are not timed out or retried behind the user's back.

- `pnpm check`: strict TypeScript and all **40 tests** passed. Five new tests cover fixed-vector compatibility, old/new vault interoperability and incorrect-passphrase rejection, timeouts with late-key disposal, failed/malformed result handling, and exact UTF-8 input plus owned-buffer cleanup.
- The actual Java helper used by the Android module compiled and passed all **four shared compatibility vectors** on JDK 22. Cases include ASCII, Unicode/emoji/NUL, decomposed text/whitespace, and a long password with a replacement character. All four took 1,107 ms together on the desktop JVM; this is not a phone timing or an Android provider/bridge test. Run `$env:JAVA_HOME='C:\Program Files\Java\jdk-22'; node scripts/check-android-kdf.mjs` to repeat.
- Web, Android Hermes, and iOS Hermes exports passed. The iOS result remains a bundle check only. Expo autolinking discovers the new Android module; the build cache now copies the local `modules` directory.
- Browser first-run regression at 393 × 852 used a fresh isolated `127.0.0.1:4175` origin and a fictional passphrase. Create my journal opened the calendar. A fictional note survived lock/reload/unlock; an incorrect passphrase left the app locked, and the correct passphrase reopened it. No captured console errors. The journal was locked, test tab closed, viewport reset, and test server stopped. No real journal was erased or used for this test.
- Native creation/unlock speed, update retention, existing biometrics, and cross-platform backup restore need the [0.5.1 focused retest](android-testing.md#051-passphrase-fix-checks). The Flip5 issue is **awaiting owner confirmation**, not marked resolved on hardware.

The final standalone ARM64 release APK built successfully after correcting the local module's Gradle metadata and coroutine import. Generated Expo registration includes `CyclePassphraseCryptoModule`. Signature verification, 16 KB zip alignment, Prettier, and Git whitespace checks passed. Package identity remains `com.liambic.cycletracker.preview`, version **0.5.1**, version code **6**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. The bundled Hermes program is 3,121,016 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.5.1-arm64-v8a.apk` (29,925,422 bytes; excluded from Git).
- APK SHA-256: `fcc3dd6debfa01eca8f9cedb1037812d21c54b3e4347250ad607abbb45fe20df`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, unchanged from earlier previews.

![Fictional note retained after first-run creation and restart](screenshots/passphrase-recovery-mobile.jpg)

## 0.4.0 owner report — October 9, 2026

The owner reported “Symptoms work well, visibility is good, and biometric is working.” This records a functional pass for those features in preview **0.4.0**, using the established Pixel 7 / Android 17 context. The report did not enumerate individual cancellation, import, accessibility, or other edge cases. Flip5 and iOS hardware validation remain pending. Earlier pending-device statements below describe the state when those checks were recorded.

## 0.5.0 calendar and visual history — October 9, 2026

Implemented year/month/day navigation, recorded cycle-day labels, cycle-length and bleeding-duration charts, all-history statistics, and chronological flow strips. Explicit no-flow observations are now separate from missing logs. Old positive-flow/spotting entries retain their observations; old default None values remain unknown. Vault envelope, passphrase, and biometric key are unchanged. CSV adds a final `Flow recorded` column.

- `pnpm check`: TypeScript and all **35 tests** passed. Seven new tests cover explicit None/clear-flow behavior, old journal migration and invalid flags, chronological run boundaries, long gaps/leap dates, actual-start cycle-day lookup, statistics with incomplete values and bounded end markers, and encrypted restore/CSV retention of the new distinction.
- Web, Android Hermes, and iOS Hermes production exports passed, including a rebuild after clarifying no-flow labels. TypeScript was checked after the final copy changes. Prettier and Git whitespace checks passed. The iOS result is a bundle check, not an IPA or device test.
- Browser checks used isolated `127.0.0.1:4174` and fictional data at 393 × 852 and 1280 × 720. Inspected mobile charts, annual tiles, desktop charts, desktop calendar/editor, and empty-history states. Sample cycle lengths were 30 and 29 days (average 29.5); the latest length remained incomplete. All three sample bleeding spans were 5 days.
- Verified year-month drilldown leaves the selected date unchanged, switching to Day view restores that selection, Today returns to today, invalid `2026-02-29` is rejected, and stepping forward from `2024-02-29` reaches March 1. Mobile month cells open the daily sheet. History-row buttons open the starting date in Day view. The symptom browser returns to the daily editor in that view.
- The previous fictional encrypted journal opened with its existing passphrase, three symptoms, and note intact. Its legacy default None correctly appeared as flow not logged. Explicit None survived lock/reload/unlock; clearing flow retained all symptoms and the note. Encrypted backup restore and CSV semantics were checked in automated tests; native file sharing/restore remain hardware checks.
- No captured browser console errors. The fictional vault was locked, sample mode exited, the test tab closed, viewport reset, and isolated preview server stopped. User storage on port 4173 was not used for these checks.
- Native update retention, biometrics, keyboard, TalkBack, large text, fold transitions, and offline restart need the [0.5.0 hardware checklist](android-testing.md#050-calendar-and-history-checks). No device pass is claimed for 0.5.0.

The signed ARM64 release APK built successfully. Signature and 16 KB zip-alignment verification passed; its signing certificate matches previous previews. Package identity is `com.liambic.cycletracker.preview`, version **0.5.0**, version code **5**, minimum API 24, target API 36, `USE_BIOMETRIC`, `allowBackup: false`, and no debuggable flag. The bundled Hermes program is 3,115,660 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.5.0-arm64-v8a.apk` (29,920,070 bytes; excluded from Git).
- APK SHA-256: `222f7c6cf1c917278024bd8fa4064446f0a2566ae688c2bfcc0d2b4be956fd26`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Cycle-length chart at phone width](screenshots/history-mobile.jpg)

![Annual calendar at phone width](screenshots/calendar-year-mobile.jpg)

![Cycle-length chart on desktop](screenshots/history-desktop.jpg)

## 0.4.0 symptom catalog and preferences — October 9, 2026

Implemented 99 curated symptoms covering the source's four reference lists, category/search browsing, a less-common browser, selected-symptom summaries, quick choices, and an encrypted perimenopause visibility preference. All 30 original labels remain supported. Existing custom labels are retained when they overlap additions to the catalog. The preference defaults on for older backups; vault format, passphrase, and biometric key are unchanged.

- `pnpm check`: TypeScript and all **28 tests** passed. Six new tests cover old catalog labels, search/category visibility, case-insensitive custom collisions, older journal imports and malformed preferences, encrypted preference/entry round-trip with CSV retention, and selection limits without partial custom additions.
- Web, Android Hermes, and iOS Hermes production exports passed. TypeScript and the production exports were repeated after a browser accessibility correction; checkbox state and button pressed state are now explicitly exposed on web. Prettier and Git whitespace checks passed.
- Browser checks used the isolated `127.0.0.1:4174` test origin with fictional data. The previous preview's journal opened with its passphrase and original note intact. Logged Hot flashes, Itchy ears, and a custom fictional symptom; the selected-day summary retained all three and the note after locking/reloading/unlocking.
- Turning off perimenopause choices survived lock/reload/unlock, removed the curated category and its search results, and left the existing Hot flashes entry visible in the daily summary. Turning it on restored the category. Sample mode's visibility change disappeared after exiting/re-entering sample mode.
- Visually checked the symptom browser at 393 × 852 and 1280 × 720. Confirmed scoped uncommon-symptom search, custom creation, empty search feedback, separate migraine-with/without-aura results, and checkbox checked/pressed states in the browser accessibility tree. No captured console errors. The test session was locked, its tab closed, the viewport restored, and the isolated preview server stopped.
- Encrypted restore and CSV retention for hidden symptoms were exercised in automated tests. Native keyboard, Android Back, TalkBack, large text, fold transitions, native backup sharing/restore, and biometric regression still require the [0.4.0 hardware checklist](android-testing.md#040-symptom-browser-checks). No owner device pass is claimed for this build.

The signed ARM64 release APK built successfully. APK signature and 16 KB zip-alignment verification passed; the certificate matches previous previews. Package identity is `com.liambic.cycletracker.preview`, version **0.4.0**, version code **4**, minimum API 24, target API 36, `allowBackup: false`, and no debuggable flag. The bundled Hermes program is 3,104,148 bytes.

- File: `artifacts/android/cycle-tracker-preview-0.4.0-arm64-v8a.apk` (29,908,558 bytes; excluded from Git).
- APK SHA-256: `88fb090ca31d1833b6ff9b8cc73bcfce7f373624e7b3a95f76f7c18e22e0260e`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Symptom browser at phone width](screenshots/symptoms-mobile.jpg)

![Symptom browser on desktop](screenshots/symptoms-desktop.jpg)

## 0.3.0 owner biometric report — October 9, 2026

The owner reported “Verified biometrics are functioning as expected.” This records a functional biometric pass for preview **0.3.0** in the established Pixel 7 / Android 17 test context. The report did not enumerate cancellation, changed enrollment, background races, restore/deletion, or other individual checklist results; those are not independently marked passed. Flip5 and iOS hardware validation remain pending. Earlier pending-device statements below describe the state when those checks were recorded.

## 0.3.0 biometric unlock — October 9, 2026

Implemented optional native biometric unlock, explicit opt-in/disable controls, authenticated OS key storage, passphrase fallback, and credential cleanup during journal creation, restore, and deletion. The portable encrypted-vault format is unchanged.

- TypeScript and all **22** tests passed. Nine new tests cover biometric round-trip and separation of key material from ordinary storage; cancellation/retry; missing or invalidated credentials with passphrase recovery; absent/malformed/mismatched references; stale/tampered protected keys; unsupported devices and canceled setup; persistence/cleanup failures; orphan cleanup without removing the journal; and key-based vault authentication.
- These biometric tests use a mocked protected-storage interface. They exercise the app's key-handling and recovery logic, not a physical biometric sensor or native prompt.
- Web, Android Hermes, and iOS Hermes production exports passed. Prettier and Git whitespace checks passed. The installed Expo dependency map reports compatible packages in offline mode; no fresh remote dependency audit was performed.
- Browser regression on the isolated `127.0.0.1:4174` origin confirmed a wrong passphrase stays locked and the existing fictional 0.2.0 journal still opens with its correct passphrase and note intact. Browser unlock remains passphrase-only. Settings were visually checked at 393 × 852 and 1280 × 720; no captured console errors. The test journal was locked, the test tab closed, and the viewport reset afterward.
- Native source/configuration checks confirm `SecureStoreModule` registration, authenticated reads/writes using a dedicated service, the iOS Face ID usage message, `USE_BIOMETRIC`, and Android backup rules excluding SecureStore. Native enrollment/prompt behavior, cancellation, app-background races, disabling, and restore/delete cleanup need the 0.3.0 hardware checklist.
- A standalone ARM64 release APK built successfully. Signature verification and 16 KB zip alignment passed. Package identity remains `com.liambic.cycletracker.preview`, version `0.3.0`, version code `3`, minimum API 24, target API 36, `allowBackup: false`, and no debuggable flag. The bundled Hermes program is 3,093,676 bytes. The signing certificate matches earlier previews, supporting installation as an update.

File: `artifacts/android/cycle-tracker-preview-0.3.0-arm64-v8a.apk` (29,898,086 bytes; excluded from Git).

APK SHA-256: `0d3fa4a24975e84d36fc258b450bf4588a65ed2c9205617b88e19b66eb152f6d`.

Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Browser settings regression](screenshots/biometric-browser-desktop.jpg)

![Browser settings at phone width](screenshots/biometric-browser-mobile.jpg)

## 0.2.0 owner test result — October 9, 2026

After receiving the 0.2.0 APK and its device regression checklist, the owner reported “Testing complete, all pass.” This is recorded as a pass for 0.2.0 in the established Pixel 7 / Android 17 test context. No additional device or timing measurements were supplied. Flip5 validation remains pending; this report does not establish iOS validation or an independent security audit.

## Pixel 7 owner report — October 9, 2026

The owner reported “Testing passed on Pixel 7” and confirmed Android **17**. This records the overall functional pass of preview **0.1.0**. Individual checklist results, timings, and security/accessibility findings were not supplied. Galaxy Z Flip5 testing remains pending. Earlier pending-device statements below describe the state at the time those historical checks were recorded.

## 0.2.0 privacy and data controls — October 9, 2026

Implemented daily entry deletion with session-only Undo, typed confirmation for deleting the local journal, and native screen capture/app-switcher protection. The vault format and passphrase remain compatible with 0.1.0.

- `pnpm check`: TypeScript and all 13 domain/storage tests passed. New tests cover complete entry restoration and history recalculation, preserving newer edits, draining pending saves before deletion, rejecting late writes, preserving unrelated storage, and recovery after failed writes/deletion.
- Web, Android Hermes, and iOS Hermes production exports passed. iOS export is a bundle check, not an IPA build or device test.
- Prettier formatting and Git whitespace checks passed.
- Browser checks used a separate origin (`127.0.0.1:4174`) with fictional data, leaving the user's existing preview storage separate. Inspected the entry confirmation/cancel flow and data controls at phone width (393 × 852) and desktop width (1280 × 720).
- Verified that whole-journal deletion is disabled in sample mode; its final button requires exactly `DELETE`, rejects lowercase input, and can be canceled. The final destructive browser action was not exercised; actual storage removal and failure paths were covered by automated tests with in-memory storage.
- A fictional note remained after cancellation and survived lock, reload, and unlock. The inspected browser reported no captured console errors; viewport overrides were reset after testing.
- Native source inspection confirms the screen-capture module is registered and React Native's Android modal inherits `FLAG_SECURE`. Actual screenshot blocking, Recents privacy, update-in-place data retention, deletion/Undo, and backup recovery still need a 0.2.0 device regression pass. The earlier Pixel 7 pass applies to 0.1.0.

The standalone ARM64 APK built successfully with the existing local toolchain. Package checks confirm `com.liambic.cycletracker.preview`, version `0.2.0`, version code `2`, minimum API 24, target API 36, `allowBackup: false`, no debuggable flag, and a bundled Hermes program (3,071,732 bytes). APK signature and 16 KB zip-alignment verification passed. The preview signing certificate is unchanged from 0.1.0, supporting an update over the existing installation.

- File: `artifacts/android/cycle-tracker-preview-0.2.0-arm64-v8a.apk` (29,719,786 bytes; excluded from Git).
- APK SHA-256: `3624c4b7bf44304b5c5dd21a8f1a41982466e9dacd722b482dfb2faf713a69ed`.
- Signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

![Desktop privacy controls](screenshots/privacy-controls-desktop.jpg)

![Phone privacy controls](screenshots/privacy-controls-mobile.jpg)

## 0.1 preview — October 8, 2026

This record separates executed checks from work still needing hardware or account access. Test journal entries are fictional.

### Automated checks passed

- Strict TypeScript compilation.
- Frozen dependency installation, Expo dependency compatibility check, and Prettier formatting check.
- Nine domain and storage tests: calendar boundaries/leap days/DST; spotting versus period starts; explicit bleeding duration; removing start markers and cramp severity; malformed journal imports; CSV formula escaping; authenticated encryption round-trip, random nonces, wrong passphrase and tampering rejection; envelope/KDF validation; ordered writes and recovery after a failed write.
- Expo web production JavaScript export.
- Android and iOS Hermes production bundle generation. These are bundle checks, not installable app builds or device execution.

### Browser checks performed

- Sample mode opens with clearly labeled fictional data.
- A new test vault can be created with a passphrase.
- Flow, period-start marker, cramp rating, and a note save and survive a reload/lock/unlock cycle.
- An incorrect passphrase leaves the vault locked with an error.
- An encrypted backup downloads and is accepted by the restore flow.
- Restoring the test backup recovers the note, flow, and cramp rating.
- Calendar, full-screen daily editor, and history screen were inspected at 393 × 852 CSS pixels.
- Desktop calendar and inline daily editor were inspected at 1280 × 720 CSS pixels.
- Loading earlier months shows the newly added months; Today returns to the current month.
- The production app reloads and sample mode opens with the local preview server stopped, using its cached offline shell.
- A second tab cannot unlock a journal already open in another tab, preventing competing snapshot writes.
- The production browser preview reports no captured console errors in the final check.

![Desktop sample preview](screenshots/desktop-preview.jpg)

### Still to validate

- An actual Android APK on Pixel 7 and Galaxy Z Flip5, including installed OS versions, fold/reopen behavior, keyboard, font scaling, background locking, file sharing, and cryptographic performance.
- Native iOS build and device behavior.
- Screen-reader navigation, browser compatibility beyond the current embedded Chromium browser, and a full accessibility review.
- OS backup policies and native task-switcher screenshot protection.
- Independent security review before real health records or public release.

### Known preview limits

The journal is a single encrypted snapshot with an 8 MB import/export limit. There is no sync, medication scheduling, notification delivery, prediction engine, full symptom catalog, PDF report, change-passphrase flow, biometric unlock, or in-app deletion flow yet. A browser vault is tied to the exact origin, so changing hostname or port requires backup/restore. Do not use this preview as the only copy of health records.

## Setup layout correction — October 8, 2026

The first-run setup card collapsed to 62 pixels wide in the browser because `flex: 0` set its flex basis to zero, overriding the intended 390-pixel width. Removed that shorthand, kept the card from shrinking, and allowed the stacked introduction to retain its content height. Feature labels and the privacy caption can wrap on narrow screens.

Verified the rebuilt production setup screen at the user's 1102 × 884 viewport, at the 900-pixel desktop breakpoint, and at 393 × 852 for phones. The desktop card measures 390 pixels wide, the mobile card fits its available width, and the breakpoint check found no horizontal content overflow. TypeScript and the web production build passed. The normal browser viewport was restored after checking.

![Corrected desktop setup](screenshots/setup-desktop.jpg)

![Corrected mobile setup](screenshots/setup-mobile.jpg)

## First Android APK — October 8, 2026

Built a standalone release-mode APK locally with Gradle 9.3.1, JDK 22, Android build tools 36.0.0, and NDK 27.1.12297006. The short build cache and pnpm's hoisted dependency configuration resolve the Windows native compiler path limits encountered during setup.

- File: `artifacts/android/cycle-tracker-preview-0.1.0-arm64-v8a.apk` (29,703,354 bytes; generated locally, excluded from Git).
- App label: **Cycle Tracker Preview**.
- Package: `com.liambic.cycletracker.preview`; version `0.1.0`, version code `1`.
- Minimum Android API 24; target API 36; native architecture `arm64-v8a`.
- `apksigner verify --verbose --print-certs` passed with the private preview certificate (RSA 3072, APK Signature Scheme v2).
- `zipalign -c -P 16 4` passed.
- APK contains its bundled Hermes JavaScript (`assets/index.android.bundle`, 3,055,376 bytes) and native libraries. It is a standalone build, with no development server required.
- Package inspection reports no `application-debuggable` flag. Expo configuration preserves `allowBackup: false` and keeps preview/store identifiers separate.
- `pnpm check` passed TypeScript and all nine existing tests; `pnpm format:check` passed after the dependency-layout correction.
- Git ignore checks exclude the signing key, credential file, and generated APK.

APK SHA-256: `267a27c00618c312e0a5cd553401561f8a44ae26b05473a7b8fcb0a37350f46e`.

Preview signing certificate SHA-256: `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`.

No physical phone or configured emulator was connected, so successful compilation and package checks do **not** establish native runtime behavior. Pixel 7/Flip5 installation, keyboard/folding behavior, passphrase performance, backup sharing, and background privacy remain to be exercised with fictional data using [the test guide](android-testing.md).
