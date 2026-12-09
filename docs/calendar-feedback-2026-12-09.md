# Calendar, daily flow and history — December 9, 2026

The owner approved the [concrete calendar proposal](design/calendar-feedback-2026-12-09/README.md). Preview **0.36.0 / build 45** implements that scope. Clover's feedback did not identify her installed version; this work is not a new physical-phone validation result. The owner continues to defer a store build.

## Changes

- A new unlocked session opens the current month with today selected. Selection is in-memory presentation state: browsing a date does not create an entry, advance a save revision or reseal the journal. A real subsequent edit still persists normally. Returning from daily editing or a brief interruption retains the deliberate selection.
- Home shows one grid with last, current and next month choices. Scrolling no longer prepends or appends months. Calendar history retains month/year browsing and date lookup, with an explicit return and Android Back handling.
- The summary distinguishes today's cycle day from the selected date's recorded cycle day. Dates before the first known start and future dates remain unknown. Today retains its own marker when another date is selected. A date tap selects; Add Details opens its daily journal.
- Add Period accepts a separate optional bleeding level for each included day. Existing values prepopulate. Only explicit day choices replace existing intensity; unrelated symptoms, notes, sleep, medication and medical records remain. Conflicting spotting/no-bleeding observations or period boundaries abort the entire operation. Long ranges use pages of 20 daily controls within the normal page scroll; all pages save together, retaining the existing 366-day limit and start-only shortcut.
- User-facing No flow/None becomes **No bleeding**. **Not logged** remains unknown, and **Bleeding · level not set** records bleeding without an invented intensity. Stored `none` values and journal format 12 are unchanged.
- Both whole-cycle column charts display their latest 12 cycles newest on the left, older to the right. Column pitch is 56 pixels at normal text size, widening with native font scale. Statistics still use full history. Daily timelines retain chronological order and incomplete values remain dashes, not zero.

Predictions, fertility methods, hormone-guide claims, alert routing and reminder scheduling are unchanged. No new theme or background is introduced.

## Verification

`pnpm check` passes TypeScript, generated-policy verification and **396 automated tests**. New domain cases cover leap-day ranges, explicit per-day edits, untouched observation retention, schema-12 encryption/reopen, malformed/out-of-range choices, atomic conflicts, idempotence, start-only and 366/367-day boundaries. The initial TypeScript invocation stalled while discovering ignored generated/cache trees; excluding those directories from the source project resolves that tooling issue without excluding application or research TypeScript.

The production web export passes. `scripts/calendar-feedback-ui-qa.mjs` uses disposable Chrome contexts and a fictional encrypted journal at 320-, 390- and 1365-pixel widths, including light/dark appearance. It checks fresh current-day selection from a stale persisted date, selection without opening the editor, Add Details, returning through tabs/logo, archive month/year/date navigation, future unknown counts, bounded Home scrolling, newest-first chart dates and no document-wide horizontal overflow. A real save is decrypted and compared against the complete expected journal. Reload retains it, browsing leaves the encrypted bytes unchanged, 31-day paging retains both page choices, cancellation writes nothing, and start-only exposes one daily control. Screenshots were inspected and no browser page errors occurred.

To repeat the browser check, build the web app, serve `dist` on loopback port 4187 with `scripts/serve-preview.mjs`, and run the QA script with Node 24's `--experimental-strip-types`. `TRIFELLE_QA_URL` can select another local preview; `TRIFELLE_PLAYWRIGHT_MODULE` can point to the installed Playwright package when it is supplied by the development runtime. The script creates and closes its own browser contexts; it does not use an existing tester browser profile.

A clock-controlled browser check advances into January 2027 while the journal is open: the normal day timer refreshes Home's three month choices, Today selects January 1, and a fresh reload/unlock opens January. The saved vault remains byte-identical throughout this month/year rollover.

Native API 36 checks pass on the owned `TrifelleRebootAPI36` AOSP x86_64 emulator using the stabilized 37.3.10 configuration. Updating the existing 0.35.1 installation preserves its encrypted file and pointer byte for byte. Browsing, Add Details, Android Back, Calendar history and tabs leave the vault unchanged. Saving five individual flow choices produces the exact expected journal: **365 existing entries retained, 370 afterward, all 54 medical records and attachment/medication/Unicode contents preserved**. Clean lock/reopen retains the saved bytes and returns to today. Normal and 200% native text layouts, the modal flow picker, cancellation and horizontal scrolling to older chart columns pass; inspected screenshots retain complete readable controls. Final crash/event logs contain no Trifelle crash or ANR. Normal text size was restored and the owned emulator was shut down.

Two test-driver retries are retained: one waited for full Android boot before calling the package manager, and one scrolled to the offscreen passphrase field after Android recreated the activity for 200% text. Neither was an app data failure. These checks do not establish physical Pixel/Flip5, hardware biometrics, TalkBack, folding or overnight reminder-delivery behavior. The existing reboot/reminder evidence remains separate; no additional reboot delivery test is claimed here.

Evidence uses fictional data under ignored `artifacts/qa/calendar-feedback/` and `artifacts/qa/calendar-2026-12-09/`; build logs and APKs also remain ignored. The final web export includes the corrected No bleeding hint and passes the browser regression again. Both Android architectures use the same compiled JavaScript; the ARM64 build reuses the prepared native project after verifying **222 tracked application/build inputs** against the workspace.

## Testing artifacts and handoff

Both release-mode **preview** APKs pass package/version/code, ZIP integrity/alignment, 16 KB ELF alignment, privacy-manifest and signing checks. They retain the preview certificate `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`, permit testing screenshots and have no direct Internet permission. Binary alignment is distinct from physical ARM64 runtime validation.

| Retained artifact under `artifacts/android/` |      Bytes | SHA-256                                                            |
| -------------------------------------------- | ---------: | ------------------------------------------------------------------ |
| `trifelle-preview-0.36.0-arm64-v8a.apk`      | 72,942,864 | `3b881dddfec3deb3940fea3a1d1f27040e17238e818d9ab8ce970a91661460f2` |
| `trifelle-preview-0.36.0-x86_64.apk`         | 73,502,639 | `afffafc3b6f857e23cc422f51d925eee35ade33fe5e0ddb3c6825b3dc24020d1` |

The ARM64 testing APK was copied to the owner's configured destination from `.tools/android-preview-destination.json`, without replacing a different file; destination SHA-256 matches the retained build. The local handoff receipt is ignored. No store AAB, Play upload or new iOS binary was produced.

## Focused phone checks

1. Keep a current encrypted backup, then install the preview over the existing app without uninstalling. Confirm existing periods, notes, attachments, medication and alert choices remain.
2. Cold-open/unlock: current month and today should be selected. Select another date and compare Today/Selected counts, then Add Details. Close or use Android Back; check selection and edits remain. Repeat after a brief background interruption.
3. Scroll Home down and back to its header. It must stop adding months. Try all three month choices, Calendar history, an older year/date, Back and Today. Fold/unfold the Flip5 if available.
4. Add a historical period with different flow levels on its first, middle and last days. Save once and reopen each day through Add Details. Check unspecified days remain bleeding with no level, and existing notes/symptoms remain. Also try start-only and cancel an unsaved range.
5. Confirm No bleeding, Not logged and Bleeding · level not set are distinguishable. An existing spotting/no-bleeding conflict must require review without partially recording the new range.
6. In Your history, newest whole-cycle columns should be on the left; swipe right for older ones. Check date/year/value pairing, tighter spacing and chronological daily timelines.
7. Repeat key screens with enlarged text and dark mode. Confirm controls remain reachable, scrolling is ordinary and TalkBack names selected/today dates and flow choices clearly. Physical TalkBack, Samsung folding and hardware biometric checks remain device validation.

Record the installed version and phone/Android version with any failure. Existing upgrade, reminder delivery/reboot and report-export checklists still apply; this calendar milestone does not replace those results.
