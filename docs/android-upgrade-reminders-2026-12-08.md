# Android upgrade and reminder reliability

**Preview 0.35.1 / build 44 / journal format 12 unchanged.** This milestone checks Android upgrades and reminders while Clover's physical-phone feedback on 0.35.0 is pending. The owner explicitly deferred a store build. No AAB, Play upload or visual redesign is included.

**December 9 follow-up:** the [stabilized-emulator reboot check](android-reboot-2026-12-09.md) closes the end-to-end reboot gap recorded below using the unchanged final 0.35.1 APK. Two consecutive reboots, alarm restoration before app launch, actual subsequent delivery, passphrase-gated notification routing and complete record retention pass. The failed December 8 attempts remain documented as historical evidence; physical-phone validation is still separate.

## Time-zone correction

The installed 0.35.0 preview reproduced a three-hour scheduling error after changing the emulator from New York to Los Angeles while the process remained alive. Unlocking preserved the old native trigger times even though the journal's local reminder time was unchanged. Restarting the process was not an adequate implementation of the existing “unlock after travel” guidance.

The backup screen also contained stale compatibility wording. It now correctly says new backups require **0.33.0 or later**, matching the format-12 multiple-day reminder migration. Earlier backups still open in the current app.

Hermes caches its local offset. Its shipped `IHermes::resetTimezoneCache()` contract requires the integration to invalidate that cache; React Native 0.86.3 does not call it. The same problem is tracked [upstream](https://github.com/react/react-native/issues/59131). The local `cycle-clock` Android module resets the cache when the device's zone changes, synchronously on the owning JavaScript thread. It does not retain the runtime pointer, read a journal, register a background task or add a permission. Unlock, foreground return and reminder permission/planning paths refresh the clock. Browser behavior is unchanged; this patch does not claim to fix or validate native iOS time-zone changes.

## Scope and reproducible checks

The retained signed **0.32.0 / build 39** preview is installed on a fresh, dedicated Android 16/API 36 AOSP x86_64 emulator, then updated in place to the retained **0.35.0 / build 43** preview. This crosses the format-11 single-day to format-12 multiple-day reminder migration. No uninstall or app-data clear occurs between versions.

| APK                                                                        | SHA-256                                                            |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `trifelle-preview-0.32.0-x86_64.apk`                                       | `93aa105e50cc39db24ce4378d8ef667c6f3cefc130f9e90af9c83d9607b07134` |
| `trifelle-preview-0.35.0-x86_64.apk`                                       | `61acd7cedd5c1a93521ea3743ff73b08eb495d29b35013c6b495299915f824dc` |
| 0.35.1 x86_64 clock-fix run, retained before the backup-wording correction | `756af518958c6cee0b7a2bef44f2b3a1e3457769ca06e73e505cce7182c83738` |
| Final `trifelle-preview-0.35.1-x86_64.apk`                                 | `02ae8591d131a599c741babb39683826ed632cdc79166e5ccfeec18bda9563cf` |

The fictional fixture has **365 daily entries, 54 medical records, a PDF attachment, a medication definition and Unicode notes**. It includes two enabled custom reminder definitions: one snoozed occurrence and one completed occurrence. Native comparisons decrypt the saved snapshot, compare every non-alert field exactly and verify the attachment checksum. Alert checks separately inspect migrated definitions and dispositions, native queue identifiers and serialized trigger timestamps.

- `scripts/upgrade-reminder-fixture.mjs` creates an encrypted version-11 fixture and inspects saved encrypted snapshots. It refuses to overwrite the initial fixture files.
- `scripts/upgrade-reminder-qa.py` requires the exact dedicated AVD name, serial, Android API, root status and retained APK hashes. It never selects a physical phone or a share recipient. Phases stop on failure; setup and reruns are explicit.
- `tests/reminder-recovery.test.ts` adds deterministic tests for multiple selected days across spring/fall daylight-saving changes, clock rollback with independent completion/snooze, and service reconstruction after lost OS alarms with removal of obsolete presented notifications.

Local commands, after configuring `TRIFELLE_ADB` and `TRIFELLE_NODE` for the local tools:

```text
node --experimental-strip-types scripts/upgrade-reminder-fixture.mjs create YYYY-MM-DD
python scripts/upgrade-reminder-qa.py baseline
python scripts/upgrade-reminder-qa.py upgrade
python scripts/upgrade-reminder-qa.py multiple
python scripts/upgrade-reminder-qa.py patch
python scripts/upgrade-reminder-qa.py timezone
python scripts/upgrade-reminder-qa.py permission
python scripts/upgrade-reminder-qa.py reboot
python scripts/upgrade-reminder-qa.py delivery
python scripts/upgrade-reminder-qa.py observe
python scripts/upgrade-reminder-qa.py restore
python scripts/upgrade-reminder-qa.py clear
python scripts/upgrade-reminder-qa.py final
```

`baseline-verify` only verifies an already-seeded baseline; it does not install, downgrade or seed. `reboot-verify` resumes verification after an already-completed reboot without opening the app first. Running `timezone` on the retained 0.35.0 build before `patch` reproduces the original failure. Run near-term delivery away from midnight, and run `observe` immediately after `delivery`. Evidence remains ignored under `artifacts/qa/upgrade-reminders/`; it contains synthetic data only. The AVD is disposable and must be created/booted separately. Starting a new emulator overlay requires a new baseline run and separately retained evidence. The explicit `delivery-baseline` recovery phase can instead seed the checksum-verified fictional `permission-restored` snapshot into a fresh 0.35.1 installation for delivery/restore checks; this never counts as an upgrade or reboot pass.

## Results

`pnpm check` passes **393 tests**, TypeScript and generated privacy-page verification before and after the Android clock correction. Production JavaScript exports pass for web, Android and iOS; this is not a native iOS result. The three new deterministic regression cases pass. The schema remains unchanged.

The **73,498,015-byte x86_64 0.35.1 APK** passes signature, package/version/code, permission allowlist, screenshot policy, disabled backup/cleartext, ZIP and ELF 16 KiB alignment checks. Its 19 native libraries include the new clock module. The certificate SHA-256 remains `6e64159ed7656a5873b6f0379e74ef1c0a8bd6b1bbaba12e51cbd26355f75576`; minimum API 26 and target API 36 are unchanged.

The **72,938,240-byte ARM64 0.35.1 APK** passes the same package/signature/privacy/alignment checks, SHA-256 `6bca904e5a3bb584c740c85d6c08abab97024c97fd917fdd0ea162054a971c2b`. Building and inspecting this APK does not establish physical-phone operation.

The final versioned ARM64 APK is copied to the testing directory from the ignored local configuration. The destination SHA-256 matches; the build copy remains under `artifacts/android/`. No different existing file was overwritten. Only the APK was copied.

The detailed native run used the retained clock-fix APK listed above. Its only subsequent application-source change is the minimum backup-version wording in `DataSettings.tsx`. The final x86_64 APK has all **19 native libraries byte-identical** to that tested build. Installing the final APK in place preserves the exact encrypted pointer/file, all non-alert records/attachment, alert state and delivery choices; its corrected backup wording was verified in the installed UI and the screenshot inspected. This final packaging check does not represent a fresh run of every earlier scenario.

### Installed upgrade checks

| Scenario                          | Observed result                                                                                                                                                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.32.0 → 0.35.0, format 11 → 12   | Exact encrypted file/pointer retained at installation; all non-alert records and attachment bytes equal after unlock; opt-ins, snooze and completion preserved; legacy notification identifier replaced.                           |
| Multiple days on installed 0.35.0 | Days 14, 21 and 29 create three native occurrences; snoozing/completing one leaves the other dates intact; pause/resume clears/rebuilds; editing to 20 and 28 cancels the old dates; cold reopen retains all records and settings. |
| 0.35.0 → 0.35.1                   | Exact encrypted file/pointer retained at installation; definitions, dispositions, opt-ins, records and attachment preserved after unlock.                                                                                          |

### Reminder checks

| Scenario                       | Observed result                                                                                                                                                                                                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Running-process travel, 0.35.1 | New York → Los Angeles → Kiritimati → New York retains the same process. Unlock shifts native epochs by the expected +3 / −19 hours, cancels old identifiers, and displays the correct cycle day across the date line. The locked queue remains unchanged until unlock.           |
| Notification permission        | Revocation clears the native queue while retaining choices. Grant plus unlock restores both future occurrences.                                                                                                                                                                   |
| Reboot registration            | Android re-registers both exact expected RTC alarm epochs before the app opens. A System UI ANR interrupts reopening; recovery succeeds after dismissing that system dialog. A repeat reboot loses the emulator process, so **a clean end-to-end reboot run is not established**. |

Actual closed-app delivery passes on the recovered environment: the app process is absent after Home/process termination (not force-stop), a real notification appears, tapping requires the journal passphrase, and unlock opens Alerts. The inspected notification shows the explicitly enabled fictional title with no private notes. The requested time is **22:34:00**; Android's notification timestamp is **22:35:33.757**, about **94 seconds later**, within the observed inexact alarm window. This is a delivery result for one bounded emulator run, not an exact-time or overnight guarantee.

### Backup recovery checks

The encrypted export is retrieved from the app's temporary export file without choosing a recipient. This AOSP image has no compatible share apps; its “No apps can perform this action” response is an environment limitation, not a successful external-share claim. The actual exported file is selected through Android's Downloads picker for restore. A wrong passphrase preserves the exact previous encrypted pointer and reminder choices. Correct restoration retains every non-alert field, PDF attachment, multiple-day definition and disposition; device delivery opt-ins and detailed notification wording reset to off, including after cold reopen. The recovery intent is cleared. No biometric reference exists on this unenrolled emulator; this does not establish a hardware-biometric reset result.

Re-enabling the restored plan schedules its remaining future day. **Turn off all reminders** clears native registrations and device opt-ins. Re-enabling then deleting the plan removes the saved definition and every remaining queued occurrence; all delivery choices finish off. The deleted snapshot still passes full non-alert record and attachment comparison.

The original emulator run and its saved upgrade evidence remain separate from the recovered delivery environment. Initial harness reruns corrected stale-save reads, reordered reminder lookup and the AlarmManager inspection (its dump exposes app/epoch rather than Expo identifiers). None of those harness corrections is represented as an app fix. The app fix was driven by the reproducible, same-process time-zone mismatch.

## Evidence limits

These checks establish the bounded emulator and automated results recorded above. They do not establish delivery under Samsung battery restrictions, real Doze/overnight conditions, hardware biometric behavior, physical ARM64 performance or Play installation. Closed-app delivery is tested by terminating the app process after leaving it normally, **not** Android's Force stop setting; force-stopped apps must be opened again. Reminder delivery uses Android's normal scheduling and is not an exact medication alarm guarantee.

Changing time zones does not decrypt a locked journal in the background. Unlock after travel to rebuild local-time schedules, as the existing Alerts guidance explains. Scheduled reminders cover a bounded horizon; users must return to the app to renew future dates. Restoring an encrypted backup retains reminder definitions but resets device delivery opt-ins and detailed notification wording.

## Focused phone feedback

Clover's **0.35.0** testing remains pending. For the December 9 meeting, collect the phone model/Android version and the following observations, alongside the [doctor-summary review checklist](doctor-summary-review-2026-12-08.md#focused-phone-checks):

1. After updating, confirm the existing journal opens and the old reminder's selected days, day 1, local time, snooze/completion and enabled state are correct. Keep a current encrypted backup before recovery testing.
2. Use a clearly named fictional reminder with a near-term time. Confirm actual delivery while the screen is locked and after leaving the app normally, then confirm tapping requires unlock and opens Alerts. Record intended and actual times.
3. Confirm changing, pausing or deleting that test reminder removes its old alert. Snoozing or marking one selected day done must leave the other selected days intact.
4. Reboot, unlock the phone, and check a future test notification. Also report whether notifications are enabled and whether Android places Trifelle under battery restrictions.
5. Report duplicate/missing alerts, confusing upcoming dates, or lost settings with the steps and approximate times. Do not include private notes/passphrases in screenshots or logs.

Backup restoration and time-zone changes are separate optional regression checks; do not replace a real journal just to provide meeting feedback. Existing physical-device results remain historical, not an automatic pass for this version.
