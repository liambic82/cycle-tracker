# Android runtime compatibility — December 4, 2026

This milestone exercises the oldest supported Android API and a 16 KB runtime with fictional journals, using the production package identity and existing upload certificate. It does not change the app, journal format, appearance or preview version. The owner separately reported that the 0.32.1 logo shortcut works; that is not a general phone or Alerts-delivery pass.

## Environments and method

| Profile | System image                                           | Runtime                                                                                     |
| ------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `api26` | Android 8.0/API 26, AOSP x86_64 revision 1             | 4 KB pages; disposable `TrifelleCompatibilityAPI26`, port 5582                              |
| `16k`   | Android 15/API 35, Google APIs 16 KB x86_64 revision 5 | `getconf PAGE_SIZE` must return `16384`; disposable `TrifelleCompatibility16K35`, port 5586 |

Both use Android Emulator 37.2.13 on Windows, 1080×1920 at density 420. The API 26 profile has 2 GB RAM/two virtual CPUs; the 16 KB profile uses 4 GB RAM/one virtual CPU. An initial Android 16/API 36 16 KB image repeatedly stalled at boot with multiple CPUs or showed System UI ANRs with one CPU. It did not complete the app flow and is not a runtime pass. Its failed environment evidence stays under `16k/`; the replacement Android 15 results use `16k35/`. Legacy log-buffer clearing, keyboard dismissal and UI hit bounds also required harness adjustments. Paced input avoids ADB bursts outrunning controlled input updates. No phone speed or universal Android compatibility claim follows.

The guarded harness refuses physical devices, unrecognized AVD names, unexpected API/page sizes, non-root diagnostic environments and APKs outside the retained store-artifact folder. It installs only `com.liambic.cycletracker`, verifies the exact installed APK digest, creates fictional records and never clears an existing journal or selects a share recipient. A local setup marker permits resuming its own interrupted fictional setup. Existing preview journals and signing identities are untouched.

Final checks use host graphics and a persistent headless launcher. Initial software-rendered runs and the replacement image's first boot had OS/launcher timeouts; the latter eventually completed after about seven minutes. `scripts/prepare-android-qa-host.ps1 -Profile api26` (or `16k`) applies HighQoS and AboveNormal scheduling only to the named running emulator, following Microsoft's [per-process power-throttling API](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-setprocessinformation). It changes no machine-wide power settings, and its settings end with the process. No controlled performance improvement is claimed. The production window's `FLAG_SECURE` is inspected directly; this harness retains accessible hierarchies instead of attempting protected screenshots.

In the 16 KB profile, `bionic.linker.16kb.app_compat.enabled=false` and `pm.16kb.app_compat.disabled=true` disable fallback. Android's [16 KB testing guidance](https://developer.android.com/guide/practices/page-sizes), checked December 4, distinguishes actual runtime testing from ELF/ZIP alignment and documents these checks. This is x86_64 emulation, not a physical ARM64 16 KB test.

## Results

Both profiles pass the same bounded flow: create a passphrase-protected fictional journal in 0.32.0, save a daily note, explicitly lock/unlock, terminate/reopen, then update without uninstalling to the AAB-generated 0.32.1 APK. The durable vault pointer is unchanged by the update. Each current installation reopens the note and exports an encrypted backup without choosing a share recipient. Temporary shared copies disappear on the next startup.

The portable reader decrypts and compares the **complete journal objects** from each baseline snapshot, updated snapshot and native export. All three match exactly within each profile, including the exact note. The native export uses a fresh encryption nonce, so its file hash differs despite identical journal content. Exports are 3,031 bytes on API 26 and 3,027 bytes on the 16 KB profile.

Both current installations deliver the exact built-in test-notification identifier after their app process is killed **without Android force-stop**. The active `NotificationRecord` belongs to Trifelle and uses the discreet wording; the private note is absent. This is observed delivery, not just a queued request or an exact-minute timing guarantee. It is not an exhaustive retest of every prediction/custom-plan case or notification delivery across reboot.

After a separate OS reboot, both installations unlock and reopen the saved note. The production activity retains `FLAG_SECURE`. Android 8 correctly reports Health Connect unavailable; Android 15 reports sleep permission off. No sleep permission or real wearable data was supplied, so this is an availability-path check, not an import validation. Final app crash-log checks pass.

The initial API 26 run resumed a completed export after correcting the harness's handling of an absent cache directory and restarting its unresponsive emulator. It reused the retained export instead of repeating the completed handoff. The Android 15 run completes the current update/export flow without that resumption. The earlier Android 16 image remains an unsuccessful environment attempt, not an app pass. No application fix was required by the final runs.

## Retained packages

The prior AAB-generated 0.32.0/code-39 universal APK supplies the update baseline (SHA-256 `d7b17aeebac7f510d19fdf5907fdb3ca062f1e0d2630da5f891ef33ecae3bc14`). Current source produces these 0.32.1/code-40 files:

| Artifact                    |      Bytes | SHA-256                                                            |
| --------------------------- | ---------: | ------------------------------------------------------------------ |
| Upload AAB                  | 61,371,088 | `071cda894ae75d725ced0c6fd24b2bc0c2a7971c63c881f5038f33e0eb66b200` |
| Local store APK             | 78,845,962 | `4f57c71ef3b7882ff42b7b4440de175725d6dad05ed86e044b601b67f1003137` |
| AAB-generated universal APK | 78,925,055 | `4032f0e0560a39f3bfe2c8e6f2290dc3e4d824ae807be1d0fc749e8b3294bca4` |

All three pass the repository's package/version, privacy/permission and ELF-alignment audit. APKs also pass ZIP alignment and compiled backup exclusions. The universal APK's upload certificate is unchanged (`8de0364d01ee09b7f1343a535229393a5beeaf5ce3cace4b756b072de5843ede`). Store screenshot protection remains enabled. These files are retained under ignored `artifacts/android-store/`; no Play upload occurred.

## Reproduction

Build with `scripts/build-android-store.ps1`, generate the universal APK with `scripts/validate-store-bundle.ps1`, then audit the retained files with `scripts/audit-android-artifact.py`. Use only the exact disposable profiles above and enable `adb root` after boot. Wait for `sys.boot_completed=1`; do not run UI drivers concurrently against the same emulator. Keep a persistent, hidden/headless launcher for emulator diagnostics.

For each profile, run:

```powershell
python scripts/android-compatibility-qa.py --profile api26 --phase create --apk artifacts/android-store/trifelle-0.32.0-upload-bundletool-universal.apk
python scripts/android-compatibility-qa.py --profile api26 --phase upgrade --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk
python scripts/android-compatibility-qa.py --profile api26 --phase reminder --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk
python scripts/android-compatibility-qa.py --profile api26 --phase observe --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk
python scripts/android-compatibility-qa.py --profile api26 --phase reboot --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk
# Wait for boot, enable adb root, then:
python scripts/android-compatibility-qa.py --profile api26 --phase inspect --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk
```

Repeat with `--profile 16k`. `create` uses the passphrase form, records a fictional daily note, then checks explicit lock and process restart. `upgrade` installs without uninstalling, compares the durable pointer, reopens the note, creates an encrypted export and confirms startup cleanup of the temporary shared copy. `reminder` schedules the built-in test notification and stops the process without Android force-stop; `observe` checks delivery separately. `inspect` checks journal reopening and the wearable-sleep availability screen after reboot.

Run `node --experimental-strip-types scripts/check-android-compatibility.mjs` to decrypt the native saved snapshots and exports with the portable reader, compare complete journal objects and assert the exact fictional note. `--profile api26` or `--profile 16k` verifies only that profile; the default requires both. The comparison requires the fictional setup provenance and expected note. Logs, encrypted fictional fixtures and UI hierarchies stay in ignored `artifacts/qa/android-compatibility/`.

Actual Play-signed split delivery, physical ARM64 16 KB operation, Pixel/Flip5 notification delivery and battery/reboot behavior, TalkBack and the broader current-build phone checklist remain separate validation. Public policy hosting, signing recovery and account verification remain release preparation. The preview remains 0.32.1; this milestone does not authorize 1.0 or publication.
