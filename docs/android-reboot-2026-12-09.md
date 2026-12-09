# Android emulator stabilization and reboot verification

This follow-up uses the existing **0.35.1 / build 44** preview. No application changes, new APK, AAB or store upload are included. The retained x86_64 APK SHA-256 is `02ae8591d131a599c741babb39683826ed632cdc79166e5ccfeec18bda9563cf`; the phone APK remains the already handed-off ARM64 build.

## Environment correction

The December 8 attempt recorded a System UI ANR, graphics-context errors and an emulator-process exit. The local QA emulator was **37.2.13**, on a Windows 11 computer with an Intel i7-12700K hybrid CPU. Google's [37.3.10 release notes](https://developer.android.com/studio/releases/emulator#37.3.10) describe a correction for headless Windows emulators being throttled onto efficiency cores, causing slow cold boots and ANRs. They also list startup/deadlock and Windows stability fixes. This is a relevant known failure mode, not proof that one upstream defect explains every earlier symptom.

The isolated QA SDK was updated to **37.3.10 / build 16970787**, retaining a local 37.2.13 rollback copy. The primary build SDK, Android app dependencies and signed APK were not updated. A new dedicated **TrifelleRebootAPI36** AVD uses the same **API 36 AOSP x86_64 revision 2** system image, 1080 × 2400 Pixel 7 profile, 3 GiB RAM and four virtual cores. The final configuration uses NVIDIA RTX 3070 Ti host graphics, disabled Vulkan and the emulator's supported `-virtio-console` option. It runs headless, with Quick Boot disabled and persistent userdata instead of a disposable read-only overlay. No host power plan, driver, security setting or clock was changed.

Updating the emulator alone was insufficient: the SwiftShader attempt cold-booted in about 226 seconds but remained offline through the 240-second reboot deadline. A subsequent host-graphics diagnostic launch with serial kernel output was stopped while still in early boot. Both were stopped explicitly, with their logs retained. Switching to VirtIO console and removing verbose kernel output completed a cold boot in about 86 seconds. These configuration changes were made together; the evidence does not isolate one as the sole cause. The existing fictional journal survived those host restarts and was compared in full before the new reboot checks. These preparation restarts do not count as passing reboots.

`scripts/start-reboot-emulator.ps1` reads ignored `.tools/android-reboot-qa.json` keys `sdkRoot`, `avdHome`, `javaHome` and `tempDirectory`. It pins the tested emulator version, refuses an unowned existing AVD or a competing emulator, creates the profile through `avdmanager`, launches it hidden and records the host process/arguments. The SDK batch script misreads JDK's bare `22` version as less than `170`; the launcher verifies JDK 22 before setting that script's version-check bypass for its own process only.

The first readiness probe was corrected to accept an unset boot-animation service when `-no-boot-anim` is explicitly enabled. It still requires `sys.boot_completed=1`, a valid changed boot ID for each reboot, the expected device/API/time zone/APK, a live host process and a responsive UI. An ANR is a failure; the driver does not dismiss it or restart the emulator to manufacture a pass.

## Reproducible test

Only generated fictional data is used: **365 daily entries, 54 medical records, a PDF attachment, medication and Unicode notes**, plus multiple-day reminders and a completed occurrence. The fresh fixture is created for the device's current day in a separate ignored output directory. December 8's evidence remains in its original directory, and each emulator launch keeps a separate log. The fixture reader compares every non-alert field and attachment bytes; alert definitions, dispositions, delivery choices and notification IDs/epochs are checked separately.

Configure `TRIFELLE_ADB` and `TRIFELLE_NODE`, then run:

```text
powershell -File scripts/start-reboot-emulator.ps1
python scripts/reboot-reminder-qa.py prepare
python scripts/reboot-reminder-qa.py reboot
python scripts/reboot-reminder-qa.py delivery
python scripts/reboot-reminder-qa.py observe
python scripts/reboot-reminder-qa.py finish
```

The new driver targets only `emulator-5582` / `TrifelleRebootAPI36` and the exact retained APK hash. Preparation refuses an existing installed preview. After an explicit emulator configuration change, `resume` verifies the existing fictional journal without replacing it; it is preparation for another test, never a reboot pass. The `--run` option selects a named directory under ignored `artifacts/qa/`; the fixture helper accepts the corresponding bounded `TRIFELLE_QA_OUTPUT`. The first reboot checks two future native alarms before opening the app, then opens/unlocks and compares the complete journal. The second schedules a near-term custom reminder plus two future dates, reboots, checks all registrations and leaves the app unopened until delivery. Tapping must require unlock and open Alerts. The final phase turns delivery off, verifies an empty queue and retained records, then shuts down only the dedicated emulator.

Each reboot must retain the host process but change Android's boot ID. Native stored identifiers and exact AlarmManager epochs are compared before any app launch. The encrypted pointer/file checksum and device opt-ins must be unchanged. Android event and crash buffers are retained and checked for ANRs/fatal crashes; booted, reopened and notification screenshots are captured.

## Results

Two consecutive Android reboots completed in the same emulator host process, without dismissing a system dialog, restarting the host or repairing application state between them:

| Check                     | Observed result                                                                                                                                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First reboot              | **17.44 seconds** from reboot request to ready/root/device verification. Android boot ID changed; both future OS alarm epochs were restored before opening Trifelle.                                                    |
| Reopen after first reboot | Ordinary launch and passphrase unlock succeeded. All non-alert fields and attachment bytes matched; reminder definitions, dispositions, choices and the two-item native queue matched, with no duplicate registrations. |
| Second reboot             | **19.80 seconds** to the same ready/verified state. A different Android boot ID and all three expected OS alarm epochs were verified before app launch.                                                                 |
| Journal protection        | Each reboot retained the exact encrypted pointer/file checksum and delivery opt-ins before any app launch.                                                                                                              |

The near-term reminder was requested for **08:43:00 America/New_York**. Android posted it at **08:44:46.187**, **106.187 seconds later**, while Trifelle remained unopened after reboot. This is a successful observed delivery under Android's ordinary inexact scheduling, not an exact-time guarantee. The inspected notification showed the explicitly enabled fictional title and generic body, with no private notes. The separate AOSP console notification belongs to this diagnostic emulator.

Tapping the real notification required the journal passphrase and opened **Alerts**. Full-record/attachment comparison and saved alert-state comparison passed again. The delivered occurrence left the queue; the other two future occurrences remained. **Turn off all reminders** then cleared the native queue and device opt-ins while retaining all records. The emulator was shut down normally only after these checks completed.

Event/crash buffers across both successful boots, reopening, delivery and cleanup contained **no ANR or fatal crash**. Booted-launcher, reopened-calendar and delivered-notification screenshots were inspected. Evidence remains ignored under `artifacts/qa/reboot-2026-12-09/`, including timestamped emulator logs, the failed-attempt logs, `*-virtio.log`, `first-reboot-boot.json`, `first-reboot-complete.json`, `delivery-reboot-boot.json`, `delivery-complete.json`, `finished.json`, alarm dumps and exact encrypted comparisons. The successful launch is `emulator-20261209-083541`, using one host process for both reboots.

Python/PowerShell syntax and JavaScript syntax/format checks pass. The fixture output-path guard rejects traversal before writing. The executed phases validate the new QA tooling against the installed APK. No application, domain, storage, dependency or layout source changed; the previous 393-test app result remains historical, rather than being presented as rerun here. No new package or store build was produced.

## Limits

This is a bounded AOSP emulator result, distinct from physical Pixel/Flip5 validation, Samsung battery restrictions, hardware biometrics, overnight Doze and Play-delivered installation. The device has no PIN; it does not establish delivery before a credential-protected phone is first unlocked after reboot. Android's ordinary inexact scheduling still applies. Clover's physical feedback remains separate, and the existing [phone checklist](android-upgrade-reminders-2026-12-08.md#focused-phone-feedback) remains relevant.
