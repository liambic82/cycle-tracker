# Trifelle

A personal period and perimenopause tracker centered on a calendar, daily symptoms, medication tracking, and useful records for doctor visits.

## Product brief

**Trifelle — Your cycle. Your space.** The owner approved the [clover identity and loading animation](docs/design/trifelle-2026-10-27/README.md) on October 27, 2026. Preview **0.22.0 / build 27** integrates the name, native/web icons, light/dark launch marks, clockwise accent animation and report branding. The [source asset pack](assets/brand/README.md) is reproducible. App identifiers, signing identity, storage keys, encrypted backups and the approved Calendar & journal layout are preserved.

The owner also authorized the first iOS test version. The native **Apple Silicon iOS Simulator build passed** and launched with inspected light/dark welcome screens. A separate **physical iPhone IPA build passed**, with all 12 embedded binaries verified as iPhoneOS ARM64. It is ready for local signing on Windows with Sideloadly and a free Apple Account; see [download, installation and testing](docs/ios-testing.md#native-iphone-package-and-free-account-installation). The free signing expires after seven days and requires refresh; no paid membership or Mac purchase is needed for this testing route. Local signing and physical-device installation remain unverified. Naming approval does not constitute trademark clearance or a public store-release decision.

The [initial feature requirements](https://docs.google.com/document/d/1tOEpyA0x_Q6Up33TXy3rcdgS_-YiQC6e1BDU2acZduM/edit) are the starting point for planning. The document's version labels are suggestions, not a fixed release scope.

The [October 9 source review](docs/source-review-2026-10-09.md) incorporates all ten comments and nine reference screenshots, including calendar view choices, richer daily logging, configurable doctor reports, and everyday education.

## Current Android test build

**Preview 0.36.0 / code 45** implements the approved calendar feedback: current-month/today startup, separate Calendar history, Today/Selected cycle days, Add Details, flow choices for individual period days, No bleeding wording and tighter newest-first charts. [Implementation and verification](docs/calendar-feedback-2026-12-09.md) · [Focused phone checks](docs/android-testing.md#0360-calendar-daily-flow-and-history). Journal format 12 remains unchanged. Physical-phone validation is separate; no store build is included.

**Preview 0.35.1 / code 44** fixes Android reminders keeping the previous time zone after travel while the app process stays alive. Unlocking now rebuilds dates using the current zone. The [upgrade and reminder review](docs/android-upgrade-reminders-2026-12-08.md) records migration, recovery and notification checks with fictional data. Journal format 12 and the approved layout are unchanged. Clover's physical-phone feedback remains pending; no new store build is included.

**December 9 reboot follow-up:** the unchanged 0.35.1 APK passes two consecutive reboots, alarm restoration before app launch, actual notification delivery and complete fictional-journal retention on the stabilized Android emulator. [Configuration, results and limits](docs/android-reboot-2026-12-09.md). Phone validation remains separate; no new APK or store build was needed.

**Preview 0.35.0 / code 43** implements the approved doctor-summary review: collapsed phone sections, a desktop section index, 20-item previews, reachable export and direct links to affected text. Paging never removes selected content from the PDF. [Scope, verification and phone checks](docs/doctor-summary-review-2026-12-08.md). Journal format 12 is unchanged.

**Preview 0.34.0 / code 42** expands offline doctor-summary PDF support to Chinese characters, Japanese kana, Korean Hangul and more symbols. The preview identifies unsupported text before export and points to the affected record. [Scope, limits and phone checks](docs/pdf-characters-2026-12-06.md). Journal format 12 is unchanged; Clover’s planned 0.33.0 testing remains pending. The last verified Play bundle remains 0.32.1.

**Preview 0.33.0 / code 41** supports several cycle days in one reminder, such as 14 and 29. The existing Alerts form explains day 1, shows upcoming dates before saving, and makes clear that one recorded period start is enough for custom reminders. Existing reminders migrate without changing their delivery-switch IDs. [Behavior and phone checklist](docs/reminder-days-2026-12-06.md). Back up first; new format-12 backups need 0.33.0+. The verified Play bundle remains the earlier 0.32.1 artifact until a new store candidate is built.

**December 4 Play preparation:** the unchanged 0.32.1 AAB's device-specific split APKs pass installation and exact journal/backup retention checks on Android 8 and Android 15/16 KB emulators. Current public-policy packaging and the [submission handoff](docs/play-submission-handoff.md) are ready; [actual Play/phone tests](docs/play-installation-checklist.md), business/account verification, hosting and signing recovery remain open. No new preview APK or public release is included.

**December 4 compatibility milestone:** the current 0.32.1 store build passes bounded Android 8 and Android 15/16 KB emulator checks for journal retention, update, encrypted backup, local reminder delivery and reboot recovery. [Evidence and limits](docs/android-compatibility-2026-12-04.md). This adds repeatable release checks; the existing 0.32.1 testing APK is unchanged. Physical-phone and Play-delivered validation remain separate.

**Preview 0.32.1 / code 40** makes the upper-left clover and Trifelle wordmark a **Go to Calendar** button on phone and desktop layouts. It returns from other sections or scrolls an open Calendar to the top, retaining the selected date and month/year view. Locked/loading branding stays noninteractive. [Focused checks](docs/android-testing.md#0321-logo-home-shortcut). Journal format and Alerts behavior are unchanged.

**Preview 0.32.0 / code 39** adds **Your data → Options → Alerts**: period heads-up, a missing-log check-in, experimental estimated fertile-window alerts, custom cycle-day reminders with private notes, and existing medication/care controls. New alert types start off. Recorded-period and explicit treatment schedules stay separate; generic notifications are the default. [Method and limits](docs/alerts-method-2026-12-04.md) · [Phone checks](docs/android-testing.md#0320-alerts). New format-11 backups require **0.32.0+**; back up before upgrading and do not downgrade after saving. Phone delivery and clinical accuracy are separate from automated scheduling checks.

**Preview 0.31.0 / code 38** adds headings, paragraph grouping, reading order and language/title metadata to doctor-summary PDFs. Repeated page furniture stays visible but is skipped by readers that honor the tags. The 36-page standard and 109-page stress comparisons preserve text and appearance; physical screen-reader testing remains separate. [PDF structure review](docs/pdf-accessibility-2026-11-23.md) · [Focused phone checks](docs/android-testing.md#0310-tagged-doctor-summary-pdfs).

**Preview 0.30.0 / code 37** speeds up doctor-summary PDF generation by reusing font work within each export. Locking or leaving the report screen cancels generation before sharing. The approved report appearance and selected content are preserved. [PDF performance and comparison](docs/pdf-performance-2026-11-04.md) · [Focused phone checks](docs/android-testing.md#0300-faster-doctor-summary-pdfs). Physical-phone timing remains separate from emulator evidence.

**Preview 0.29.0 / code 36** moves Android journal encryption and integrity hashing to native background work and removes redundant saves when opening the selected date or locking a saved journal. The existing backup format and approved appearance are preserved. Four fictional journals up to 4,900 daily entries pass native save/reopen comparisons, including an attachment-heavy case. [Native performance and recovery review](docs/native-journal-performance-2026-11-02.md) · [Focused phone checks](docs/android-testing.md#0290-native-large-journal-saves-and-recovery). Emulator evidence is separate from pending physical-phone validation.

**Approved store presentation:** [A · Clover & cream](docs/design/play-store-2026-10-31/android/index.html) now has a feature graphic and six portrait assets with actual Android emulator captures and fictional records. The owner approved its composition, captions and ordering. Nothing has been uploaded or published.

**Preview 0.27.2 / code 34** repairs enlarged-text bottom navigation: full labels reflow into two rows when space is tight, while normal text keeps the existing four-tab row. [Focused phone checks](docs/android-testing.md#0272-enlarged-text-navigation) cover all four destinations, 130–200% text and display/rotation changes. Browser and emulator checks remain separate from physical-phone validation.

**Preview 0.27.1 / code 33** fixes native calendar wrapping that could put Saturday in the next row. Month, annual mini-calendars and the period picker now keep exactly seven cells per week. [Evidence and artwork](docs/design/play-store-2026-10-31/android/README.md) · [Phone checks](docs/android-testing.md#0271-calendar-weekday-alignment). The Android emulator check is separate from pending Pixel/Flip5 confirmation.

**Preview 0.27.0 / code 32** adds verified browser migration to IndexedDB and removes the previously observed localStorage ceiling for the encrypted journal. Real-browser tests now restore, save, reload, unlock and export a roughly 7.9 MB fictional vault. Missing/unavailable storage remains a visible error; interrupted migration is retryable. [Migration and evidence](docs/browser-storage-migration-2026-10-31.md) · [Update checks](docs/android-testing.md#0270-browser-storage-and-native-regression). This milestone primarily improves the computer/browser app; native device validation remains pending.

**Preview 0.26.0 / code 31** makes restore/deletion cleanup resumable after interruption and preserves the old photo, biometric access and reminders if replacement does not commit. Rapid waiting saves are combined to reduce redundant encryption. [Recovery and fictional-history measurements](docs/journal-recovery-performance-2026-10-30.md) · [Focused phone checks](docs/android-testing.md#0260-interrupted-recovery-and-large-histories). Its browser-quota finding is addressed by the 0.27.0 migration above. No new phone pass or Play release is implied.

**Preview 0.25.0 / code 30** repairs a restore failure that could overwrite the prior journal before committing, adds a browser warning for unsaved changes, keeps covered controls out of keyboard/accessibility navigation and improves busy/heading/selection semantics. Larger-text privacy controls now wrap. [Review and remaining limits](docs/accessibility-recovery-review-2026-10-30.md) · [Focused phone checks](docs/android-testing.md#0250-accessibility-and-recovery). No new device pass or store release is implied.

**Preview 0.24.0 / code 29** adds offline **Privacy & support** access before setup and from Your data, uses the same policy in Health Connect, removes unused release networking/push/badge permissions and excludes private data from Android backup/transfer rules. The signed production AAB and public policy/support files are prepared locally; nothing has been uploaded or published. [Focused phone checks](docs/android-testing.md#0240-privacy-and-store-preparation) · [Privacy audit](docs/android-privacy-audit-2026-10-30.md) · [Store build and reviewer guide](docs/android-store-build.md) · [Listing draft](docs/play-listing-draft.md). Organization verification, public policy hosting, signing recovery and Play/device validation remain open.

**Preview 0.23.0 / code 28** hardens Android journal storage for larger histories, verifies writes before committing, preserves recovery after interrupted saves/deletion, removes unused broad permissions and cleans up private export files without cutting off Android share recipients. Back up before updating and do not downgrade after the first save. [Focused update checks](docs/android-testing.md#0230-storage-and-export-hardening) · [Play release plan](docs/play-release-plan.md). Publisher: **Plowden Digital**; support: **plowdendigital.apps@gmail.com**. Real-device validation and store preparation remain open.

**Preview 0.22.0 / code 27** applies the approved Trifelle branding over the existing local app. [Brand/update checks](docs/android-testing.md#0220-trifelle-branding) cover update retention, launch/loading, Reduce Motion, theme preservation and exports. The existing feature checklists below still apply.

**Preview 0.21.0 / code 26** implements the approved **Calendar & journal** layout: calendar first, focused daily entries, quiet Journal settings, one combined pinned/logged symptom list, charts first in History, and grouped wearable sleep controls. Existing soft palettes and backgrounds remain, with sans-serif section headings and a serif brand. Explicit-save forms identify pending form changes; journal persistence feedback and errors stay near the active editor. [Approved scope](docs/layout-proposal-2026-10-17.md) · [Focused phone checks](docs/android-testing.md#0210-calendar--journal).

**Preview 0.20.0** introduced the earlier **Journal first** direction (superseded by Calendar & journal): a compact current-cycle summary, reorderable daily sections, pinned symptoms, shorter copy, collapsed Explore and a single scrolling calendar with earlier/later months. The optional educational hormone guide includes estrogen, progesterone and testosterone; it is not a measurement or prediction of personal hormone levels. Android sleep import can optionally check a chosen source after unlock, with corrections and overlaps left for review. [Approval, scope and evidence](docs/testing-feedback-2026-10-16.md) · [Phone checklist](docs/android-testing.md#0200-journal-first-and-foreground-sleep-import).

[Period and sleep retest](docs/android-testing.md#0190-period-ranges-and-bulk-sleep-import) · [Consolidated Android checks](docs/android-testing.md#0180-consolidated-local-android-test-build) · [Completed scope and remaining dependencies](docs/android-completion.md) · [Validation evidence](docs/validation.md).

[Prediction research, October 11](docs/prediction-research-2026-10-11.md) now records the evidence, dataset candidates and validation plan. `pnpm research:predictions` evaluates the full existing prediction policy on fictional histories. This is research tooling; the app's method remains experimental and unchanged.

The [benchmark and source-intake follow-up](docs/prediction-benchmark.md) adds participant-separated comparisons and audits a licensed original dataset with 198 menstrual histories. [Record preparation](docs/prediction-record-preparation.md) retains 15,646 distinct starts in fixed development/calibration/test groups, preserving unknown context and separate audit annotations. `pnpm research:prepare-zenodo` reproduces the local files and manifest. The conditional comparison plan was fixed before external results were examined.

The [controlled development comparison](docs/prediction-controlled-comparisons.md), [implementation review](docs/prediction-heldout-review.md) and [held-out evaluations](docs/prediction-heldout-results.md) are complete. Five fixed methods were compared without tuning; the weighted candidate did not improve on the median in development, calibration or final test. On 42 final-test participants, median/weighted mean absolute errors were 5.666/5.727 days against the next recorded start. Unknown source context and long gaps between records prevent treating this as clinical or prospective validation. The app's experimental method is unchanged.

The [internal statistical review](docs/prediction-statistical-review-2026-10-12.md) is complete. At the owner's direction, external clinical/statistical review is not a project requirement. The review supports retaining the experimental median with proportionate claims; it is not clinical validation. The [prospective evaluation draft](docs/prediction-prospective-protocol.md) and [new-data suitability review](docs/prediction-data-suitability.md) remain optional future research planning. A suitable authorized cohort, study size/thresholds and a local record of issued forecasts are unresolved if that study is pursued. No prospective capture or study has started.

## Agreed direction

- Local Android features are implemented for consolidated phone validation. The October 27 direction authorizes the iOS test port now while pending Android checks remain open. Cloud sync and automatic background wearable syncing follow later.
- Use internal statistical review and clear prediction disclaimers; no external prediction-review sign-off is required. Predictions are experimental and are not medical advice.
- Plan for eventual publication in Google Play and the Apple App Store.
- Support use on a computer as well as on a phone.
- Launch with a modest upfront purchase price; the exact price is still to be decided.
- Keep the core app fully usable offline, without requiring cloud sync.
- Include export, backup, and restore so users can retain and transfer their records.
- Make automatic cross-device sync optional, with end-to-end encryption if enabled.
- Evaluate sync on a free hosting tier during development and measure actual usage.
- Decide how to fund ongoing sync costs before public release. An upfront app purchase does not yet promise unlimited hosted sync.

## Initial device testing

| Device                 | Testing role                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| Samsung Galaxy Z Flip5 | Initial user's daily use, usability feedback, and foldable behavior |
| Google Pixel 7         | Developer-owner's functional testing and regression checks          |

On both phones, check calendar navigation, daily logging, offline persistence, medication reminders, app locking, and backup/restore as those features become available. Check larger text settings, keyboard interaction, rotation, and returning to the app after it has been in the background.

For the Flip5, verify that closing and reopening the phone preserves the selected day, calendar position, and any in-progress entry. Check the main-screen layout when fully open and partially folded, following [Android's foldable design and app continuity guidance](https://developer.android.com/develop/ui/compose/layouts/adaptive/foldables/learn-about-foldables).

The owner reported that previews 0.1.0 and 0.2.0 passed testing on the Pixel 7 running Android 17 on October 9, 2026. The 0.2.0 response was “Testing complete, all pass.” The owner then confirmed biometrics functioning as expected in 0.3.0 in the same test context. Individual biometric edge-case results and timings were not supplied. Flip5 testing and its Android/One UI versions are still pending.

The owner subsequently confirmed that symptoms, visibility, and biometrics work in 0.4.0 in the same Pixel 7 / Android 17 context. This functional report does not individually validate every edge case in the device checklist.

The owner reported that creating a journal on Galaxy Z Flip5 in 0.5.0 stayed on the creation spinner for over a minute. Preview 0.5.1 addresses the likely JavaScript key-calculation bottleneck with native Android cryptography, progress messages, and a bounded calculation. Confirmation on the Flip5 is pending; its Android/One UI versions have not been reported.

## Working preview: 0.17.0

The first implemented milestone uses React Native, Expo SDK 57, and TypeScript for Android, iOS, and browsers. It includes:

- Year, continuously scrolling month, and daily journal views with a shared selected date, past-date entry, and recorded cycle-day labels.
- **Explore cycle context** from the calendar or a daily entry: recorded day/flow context and nine browsable education topics, with bundled offline text and links to public health sources. General hormone information is separate from the selected day's records; personal phase stays undetermined. Hiding perimenopause choices also hides its dedicated education topic.
- **Explore period estimate** is optional and experimental. It requires seven recent recorded starts, a review of completeness/current context, and acceptable historical checks. It shows the fixed median method, historical spread, and earlier-entry errors; estimates expire without rolling forward. Choices reset when leaving. No predicted bleeding is added to the calendar, and this is not clinically validated or usable as contraception. See [method and validation limits](docs/period-estimates.md).
- Daily flow, explicit period start/end markers, grouped and custom symptoms, cramp severity, and notes.
- Optional 0–10 severity for every logged symptom through **Rate symptoms**, including custom and mood labels. Not rated differs from an explicit 0; clearing a rating keeps the symptom. **History → Explore symptom history** provides searchable labels, 30/90/365-day ranges, fixed-scale dated bars and links to entries. Ratings follow the selected symptom/mood sections in doctor summaries and are included in journal CSV and encrypted backups.
- Optional **Sleep details** records estimated time asleep, subjective quality and night wakings for the main sleep ending on that date, including daytime sleep. Each field can remain unlogged; 0 is explicit. The form saves only with **Save sleep details**, and Cancel preserves the saved record. **History → Explore sleep history** has 30/90/365-day ranges and links to dated entries. Sleep has its own doctor-summary section and CSV columns, and is retained in encrypted backups.
- **Your data → Import wearable sleep** reads recent sleep shared through Android Health Connect, targeting **Fitbit Inspire 3** for the first device validation. Sleep-read permission, 7/30-day reads and separately granted optional 90/365-day history, source selection and individual or batch review precede manual import. Optional **Import when I unlock** saves new non-overlapping sessions from an explicitly chosen source after unlock while foregrounded; changed/overlapping sessions need review. It starts off, resets off after restore/disconnect and never runs while locked or in the background. Removed source records stay suppressed until explicitly restored/reimported. Copies retain source/times/stages, stay separate from manual records, deduplicate by source/record identity and require review for corrections. Missing stages remain unknown; naps/overlaps are not summed. Copies can be removed with Undo. Disconnect stops reads while retaining copies. Browser/iPhone can display transferred copies but cannot connect yet. [Implementation and limits](docs/wearable-sleep.md) · [Inspire 3 phone checks](docs/android-testing.md#0170-fitbit-inspire-3-sleep-import).
- Optional **Products & bleeding details** for pads, tampons, cups, discs, period underwear, liners, and other products. Records include use/change/emptying, quantity, optional local time, type/size, and observed cup/disc amount. Editing, confirmed removal, and Undo are available.
- Clot and flooding observations distinguish Yes, No, and Not logged. These details do not infer flow, cycle boundaries, or blood-loss estimates, and clearing flow preserves them.
- A short explanation beneath **Flooding noticed?** defines the term where it is logged.
- Optional sexual activity, activity intensity, orgasm, and libido records. Each field is independent, autosaves, and distinguishes unlogged values from explicit No/None. Daily summaries say only that details are logged.
- Medication and supplement definitions with daily, selected-weekday, repeating on/off, and as-needed schedules. Users enter dose labels and local times; on/off schedules can include a user-entered placebo/off-day label. Dated changes and pauses preserve earlier schedule history.
- Daily dose records with Taken, Skipped, or user-marked Taken late, actual amount/date/optional time, and a reason or note. Unrecorded doses stay unknown. Records retain their original planned dose/name, can be edited, and have confirmed removal with Undo. Schedule and dose forms save explicitly.
- Optional medication reminders in the installed mobile app, using saved schedule times and discreet text. Each medication is off initially; permission, test delivery, refresh, and turn-off controls are in Your data → Alerts. Plan/dose changes update pending alerts. Reminders queue up to 30 days / 60 distinct times, show when to unlock to renew them, and send a refresh notice. Unlock after a time-zone change. Phone settings can delay or silence delivery; hardware validation is pending. Browser and sample journals do not send notifications.
- The full source symptom catalog (99 choices), searchable categories, a dedicated less-common browser, and quick choices. Logged symptoms remain visible across categories.
- An encrypted preference to hide curated perimenopause choices without removing existing logs or custom symptoms.
- Cycle-length and bleeding-duration charts with average, shortest, and longest recorded values. Incomplete cycles remain unknown.
- Flow strips inside each cycle, distinguishing bleeding, spotting, explicitly recorded no flow, and unlogged days. Clearing a flow log preserves other daily details.
- A passphrase-encrypted local journal, autosave, manual locking, and background locking after a minute. Android 8+ and the iOS preview use background native passphrase key calculation; browsers use Web Crypto. Existing passphrases and backup format are preserved.
- Encrypted backup/restore and readable CSV export. Each sexual-health column requires a separate choice for each CSV export, with all four off initially. Dates containing only excluded fields are omitted; notes and symptom labels remain included. Encrypted backups always retain the full journal.
- Journal CSV includes recorded doses and their notes. A separate readable CSV contains complete dated medication schedule history; encrypted backups retain both.
- Doctor summaries under **Your data**, with a date range, selectable sections, an on-screen preview, and printable PDF export. Include recorded cycles, flow/bleeding observations, products, symptoms, moods, medication schedules, and doses. Notes and each sexual-health field start off for every new report. PDFs are generated locally with bundled fonts and contain readable, unencrypted information.
- Daily entry deletion inside the date header’s Entry options menu, with confirmation and session-only Undo. The entry footer explains autosave and shows the actual save status. Whole-journal deletion remains separately confirmed.
- Screenshots enabled in testing previews, as requested by the owner. Store builds retain native capture prevention; browsers cannot prevent screenshots.
- Show/hide eye controls for passphrase setup, confirmation, unlock, and restore. Each field starts hidden and hides again on submission or backgrounding.
- Optional biometric unlock in the installed mobile app, using an OS-protected copy of the encryption key. Passphrase fallback and backup recovery remain available; browsers continue to use the passphrase.
- A separate fictional sample journal; demo edits are never saved to the real journal.
- Responsive desktop and phone layouts, plus a cached offline browser shell in the production web build.

This is a development preview, not a finished store release. **1.0 requires an explicitly agreed release scope and readiness decision.** Arbitrary vendor import mappings, further wearable hardware validation, accessibility/security review and store preparation remain open. Prediction claims must stay within the available evidence; external review is not a release gate. Cloud sync and automatic background sleep syncing are deferred. See [the Android completion record](docs/android-completion.md) for the exact boundary. The latest reported phone pass is 0.15.0; the consolidated device pass is pending. October 12 feedback confirms use of a newer preview for entry and backup creation, with period-entry and sleep-import improvements in 0.19.0; October 16 feedback led to the approved 0.20.0 daily-use improvements. The app records existing user-entered plans and results; it does not recommend dosing or interpret lab results.

Doctor reports support up to 366 days per export. Excessively large reports request a shorter range or fewer sections rather than silently dropping records. The bundled font supports Latin, Greek, and Cyrillic text; unsupported scripts or emoji stop PDF export with an explanation. Journal content and CSV export remain intact. Reports include recorded information only, with no predictions or clinical interpretation. Lab records are included only when their report section is selected; attachment contents are excluded. Free-text labels and selected notes are not automatically redacted.

Journal content is now **format 11**, adding encrypted alert settings, custom cycle-day plans, notes and snooze/dismissal records. Formats 1–10 migrate while preserving records; new alert delivery types start off. New backups need **0.32.0+**. Restore retains definitions but turns automatic sleep import, notification delivery and detailed notification wording off. Backups include medical attachments, observations, imported sleep, care and cycle plans; connection grants and delivery opt-ins stay device-local. The encrypted envelope, passphrase and biometric key are unchanged. Android minimum is API 26 (Android 8); Health Connect requires a supported Android 9+ phone. Medical files are limited to PDF/JPEG/PNG, 512 KiB each, two per record, within the existing whole-vault limit. Exact original bytes and metadata are retained in encrypted backups; exported copies are readable.

Appearance is available under **Your data → Customize appearance** in preview **0.14.0**: nine palettes, System/Light/Dark, twelve approved built-in backgrounds, Plain/Soft wash, a visibility slider, and reset. Choices save on this device; sample choices are temporary. Installed artwork works offline. Personal JPEG/PNG photos can be previewed, applied, replaced and removed; a smaller copy is encrypted on the device and hidden while locked. Reset and journal replacement/deletion remove the copy, leaving the original untouched. Appearance and photos stay out of journal backups and reports. [Artwork gallery](docs/design/backgrounds/README.md) · [Device checklist](docs/android-testing.md#0140-personal-photo-backgrounds).

## Run locally

Use Node.js 24 LTS and pnpm 11.19.0:

```sh
pnpm install --frozen-lockfile
pnpm web
```

The web development server normally opens at http://localhost:8081. Choose **Explore with sample data** to review the experience without setting up a journal. The development server needs a connection to this computer; it is not the offline production build.

For a checkout or build resources on another drive, see [Windows development locations](docs/windows-development.md) for ignored local path configuration and migration checks.

On this Windows workspace, if pnpm is not on PATH, `./scripts/pnpm.ps1` reuses the available desktop runtime. For example:

```powershell
.\scripts\pnpm.ps1 web
.\scripts\pnpm.ps1 check
```

To build and preview the offline browser version:

```sh
pnpm build:web
pnpm preview
```

Open http://127.0.0.1:4173. Load it once while connected so its app shell can be cached. Real hosting requires HTTPS for encryption APIs, browser edit locks, and the service worker. A browser vault belongs to its exact origin; localhost, 127.0.0.1, different ports, and a future public domain do not share data. Transfer it using encrypted backup/restore.

After a browser update, load the app while connected, then close every app tab for that address and reopen it so the new offline shell can activate. An older open tab can keep the previous offline version active. Do not clear site storage to update: it contains the encrypted journal.

## Verification and phone builds

```sh
pnpm check
pnpm build:all
```

`check` runs TypeScript and the domain/storage tests. `build:all` verifies web JavaScript and Android/iOS Hermes bundles; it does not create or test an APK or IPA.

`scripts/build-android-preview.ps1` builds a standalone APK using the Android SDK installed on this Windows computer. The app is now labeled **Trifelle Preview** and updates the existing preview installation using the same private signing key. See [Android installation and testing](docs/android-testing.md) for the build command, signing-key location, and device checklist.

`eas.json` defines internal Android/iOS preview, iOS simulator, iOS TestFlight-build and future production profiles. No EAS account/project has been linked yet. The repository's macOS workflow builds an unsigned Apple Silicon simulator app without signing credentials; see [iOS testing](docs/ios-testing.md). `app.config.ts` selects the stable preview identifier when `APP_VARIANT=preview`; the store identifier remains provisional. No public store submission is authorized.

## Data handling

The local vault uses AES-256-GCM with a fresh secure random nonce on each save, and a key derived from the passphrase using PBKDF2-SHA256. The passphrase is not stored. Encrypted journals use app-private files on Android, IndexedDB in browsers and AsyncStorage on iOS. AsyncStorage retains small storage markers, device-local reminder opt-ins (opaque medication IDs and the public vault salt, without names or schedules), and, when enabled, a non-secret biometric reference; the optional unlock key is protected separately by the OS and requires biometric authentication. Enabled reminders give the phone OS generic notification text and future timestamps, so those times exist outside the encrypted vault. No medication names, amounts, notes, or decryption keys go into notifications. Reminder choices are excluded from backups and reset on restore. There is no server or analytics integration. Browser editing is restricted to one unlocked tab to prevent conflicting writes.

There is no passphrase reset. Keep the passphrase and a separate encrypted backup. CSV and PDF exports are deliberately readable. Browser storage can be cleared or evicted. This early implementation still needs native-device testing and a security review before real health data or a public launch. See [architecture and security notes](docs/architecture.md) and [the validation record](docs/validation.md).

## Decisions still open

- Native-device validation and a future sync provider.
- Whether automatic sync ships in the first release and how it is priced.
- Exact first-release feature scope, including the hormone estimates and clot logging dependencies noted in the brief.
- Attachment limits and hosting budget, informed by measured use of lab-report photos and PDFs.

No hosting service, paid service, or store release has been set up.
