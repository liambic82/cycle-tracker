# Android store build and reviewer handoff

Updated December 6, 2026. These commands build locally; none upload to Play. Current preview is **0.34.0 / code 42**; the last verified store artifacts remain **0.32.1 / code 40** and must be rebuilt before submitting the reminder and PDF changes. The [Android compatibility record](android-compatibility-2026-12-04.md) identifies the current upload AAB, local APK and AAB-generated universal APK, their hashes and bounded emulator checks. The current preview adds broader PDF character support after 0.33.0’s reminder changes; see [the focused PDF checks](pdf-characters-2026-12-06.md). Older examples below retain their original versioned filenames; use current filenames for a new handoff. All remain pre-release versions.

## Identities and signing

| Artifact                              | App ID                             | Signing                       | Intended use                                                  |
| ------------------------------------- | ---------------------------------- | ----------------------------- | ------------------------------------------------------------- |
| Preview APK                           | `com.liambic.cycletracker.preview` | Existing preview key          | Updates existing testers; screenshots enabled                 |
| Store AAB                             | `com.liambic.cycletracker`         | Dedicated Trifelle upload key | Candidate for a future Play test track                        |
| Store local-test APK / bundletool APK | `com.liambic.cycletracker`         | Upload key                    | Local production-configuration testing; screenshots protected |
| Future Play-delivered APKs            | `com.liambic.cycletracker`         | Play App Signing key          | Must be tested through Play separately                        |

The upload certificate SHA-256 is `8de0364d01ee09b7f1343a535229393a5beeaf5ce3cace4b756b072de5843ede`. It is distinct from the preview certificate. Google Play App Signing has not been configured for Trifelle; do not describe the upload key as the future Play signing key.

Both release variants remove direct internet, remote-push and unused launcher badge permissions. Development networking remains available in Debug. The store variant keeps screenshot protection enabled; the preview preserves the owner's testing screenshot setting.

The owner's testing-APK handoff folder is recorded locally in ignored `.tools/android-preview-destination.json`, under `directory`. After verification, copy the versioned test APK to that folder and compare its SHA-256 with the build copy. Keep the original under `artifacts/`, preserve different existing files, and report an unavailable destination. This is a handoff step; the build scripts still output to `artifacts/`. The personal path and APKs are not committed, and signing material is never part of the handoff.

## Build

Use Node 24+, the repository pnpm helper, Android SDK and JDK 22. The short build caches have source markers and guarded replacement paths. They exclude credentials and health records from copied build inputs.

```powershell
./scripts/pnpm.ps1 privacy:generate
./scripts/pnpm.ps1 check
./scripts/build-android-preview.ps1
./scripts/build-android-store.ps1
```

The initial upload key has already been generated on the development machine. `-CreateUploadKey` is only for first setup on a machine with no existing pair; the helper refuses a partially missing pair and does not replace an existing key. Store output goes under ignored `artifacts/android-store/`: a signed AAB, local-test APK, SHA-256 files and public upload certificate. The store Gradle init script rejects the preview app ID and missing upload credentials instead of falling back to a debug key.

**Credential recovery remains an owner step before the first upload.** The upload keystore and `password.dpapi` stay under ignored `.tools/android-signing/store-upload/`. Windows DPAPI protects the password for the current user/machine; copying those two files alone is not a portable recovery backup. Arrange a separate recoverable backup of the key and password in an owner-controlled secure vault. Do not commit or email either. The build does not provision cloud secrets or change the shared Play account.

## Validate the actual output

Download [Google bundletool 1.18.3](https://github.com/google/bundletool/releases/tag/1.18.3) as `.tools/bundletool-all-1.18.3.jar`. Expected SHA-256: `a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29`. The validation helper checks this hash, passes the keystore password through stdin and creates an ignored universal APK from the AAB for inspection.

```powershell
./scripts/validate-store-bundle.ps1 -Bundle artifacts/android-store/trifelle-0.32.0-upload.aab
python scripts/audit-android-artifact.py artifacts/android-store/trifelle-0.32.0-upload.aab --version 0.32.0 --code 39 --java '<JDK>/bin/java.exe'
python scripts/audit-android-artifact.py artifacts/android-store/trifelle-0.32.0-upload-bundletool-universal.apk --version 0.32.0 --code 39 --aapt '<SDK>/build-tools/36.0.0/aapt.exe' --zipalign '<SDK>/build-tools/36.0.0/zipalign.exe'
```

Use actual local SDK/JDK paths in place of the placeholders. Verify the AAB signature with `jarsigner -verify`; self-signed upload-certificate and missing timestamp notices are expected, but unsigned payload entries or invalid signatures are not acceptable. Verify APK signatures with `apksigner verify --print-certs`. The auditor checks CRCs, identity/version, embedded screenshot setting, release privacy controls, health scope, allowed permissions, 64-bit ABIs and 16 KiB ELF alignment. APKs additionally verify ZIP alignment and backup rules. It does not install the app or claim a real 16 KiB device pass.

## Reviewer walkthrough

For the new Alerts flow, open **Your data → Options → Alerts**. Configure history/timing or a fictional custom treatment-day reminder in sample mode; actual delivery requires a disposable unlocked journal and notification permission. New types start off. Review the estimated-fertility limitations; no calendar estimate confirms ovulation or supports contraception. Default notifications are discreet, and detailed titles require a separate privacy choice. Use the [0.32.0 test checklist](android-testing.md#0320-alerts) for delivery, cancellation and restored opt-ins. The locally generated December 4 policy pages still require public hosting before submission.

There is no online app account or supplied shared credential. On a fresh installation:

1. Open **Privacy & support** before creating a journal; the full policy works offline.
2. Choose **Explore with sample data** to inspect the calendar, history and fictional records without touching a saved journal. Sample mode does not send reminders or connect to a wearable.
3. To test persistence, choose **Make it yours** and create a disposable journal with a reviewer-chosen passphrase of at least 12 characters. Keep it for that installation; do not send it to the developer.
4. Record a fictional period/date, reopen it, lock/unlock and make an encrypted backup. Use a disposable installation for restore/deletion checks.
5. Optional biometrics require supported device authentication. Optional local reminders require notification permission. Sleep import requires a compatible Health Connect installation and a source app that has written sleep records; existing sample sleep is not proof of a device connection.

The Play listing/reviewer instructions must explain these prerequisites. Do not provide a real tester's account, records or passphrase to Google reviewers. The production-identity local APK and eventual Play-signed build may not update over one another because their signing certificates differ; keep backups and validate the actual Play installation separately.

## Policy/support site handoff

`src/content/privacy.json` is the policy source. `pnpm privacy:generate` produces `public/privacy.html`, `public/support.html` and the Android native policy string. `pnpm check` detects drift. The functional in-app screen reads the JSON directly and uses existing app styling; no new appearance options are introduced.

The current `artifacts/site/trifelle-support-site-0.32.1.zip` includes only the public HTML/CSS, approved icon and hash manifest. It supersedes the obsolete 0.25.0 ZIP and includes the December 4 Alerts disclosures. Its `index.html` is a copy of the support page. Run `scripts/package-play-handoff.py` with Node available (or `TRIFELLE_NODE` set) to verify policy parity, local links/anchors and package contents. Existing different archives are preserved; use a new handoff `--revision` for changed release documents. Hosting has not been configured, and there is no live Trifelle policy URL to submit yet. Finalize the hosting provider details in the policy before publication, then check the public policy directly without authentication and enter that exact URL in Play Console. In-app text already works without a hosted URL. The approved 512-pixel icon copy is at `artifacts/store-materials/trifelle-play-icon-512.png`.

Account organization verification, upload-key recovery, final price/countries, Play App Signing, declarations, hardware testing and owner publication approval remain separate release requirements in the [release plan](play-release-plan.md).

## Device-specific installation and submission handoff

The December 4 [split installation record](play-split-installation-2026-12-04.md) verifies the current AAB's generated APK sets on Android 8 and Android 15/16 KB emulators. `validate-store-bundle.ps1` accepts `-DeviceSpec` plus `-DeviceName` to generate distinct split archives, and now refuses to overwrite an existing archive. Omitting both retains universal generation. Passwords still travel only through stdin.

Use the [submission handoff](play-submission-handoff.md) and [Play installation checklist](play-installation-checklist.md) for the next Console session. The owner chose 9.99 and broad supported paid-app availability; USD is the assumed base currency pending Console entry. Live inspection confirms the account remains personal, Trifelle has no app entry, and the shared account has a February 1, 2027 trader-declaration deadline. Organization verification, public policy hosting, key recovery and required legal declarations remain open. This local split test does not establish actual Play delivery.
