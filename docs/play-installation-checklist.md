# Play installation checklist

Prepared December 4, 2026 for **0.32.1 / code 40**. This is a test protocol, not a completed Play or phone validation record. Use a disposable fictional journal for destructive, interruption and reinstall checks.

## Installation sources must stay distinct

- Preview: `com.liambic.cycletracker.preview`, existing preview certificate. Existing testers use this app.
- Local store universal/splits: `com.liambic.cycletracker`, upload certificate. Bundletool can test package selection and installation locally.
- Actual Play test: same store package, **Play App Signing certificate**. Install from the test-track opt-in/Play link and record installer provenance. Do not assume an upload-key APK updates a Play-signed installation.

Google documents [local bundletool testing and Play test tracks separately](https://developer.android.com/tools/bundletool). Local split success is not a Play-delivery result.

## Before inviting testers

1. Resolve the account requirements and create Trifelle's app entry. Preserve the intended paid-app model; exact price and countries need the owner's choices.
2. Verify the retained AAB's hash against the release handoff. Configure Play App Signing, retain the displayed public signing certificate, and confirm upload-key recovery. Never place keys, passwords or tester addresses in Git.
3. Enter current listing/reviewer copy, required declarations and the verified public policy URL. Upload to the internal track when prerequisites are met. Inspect bundle/device warnings and the pre-launch report, recording failures rather than treating an upload as a pass.
4. Create a test opt-in link and privately manage authorized tester membership. No invitations have been sent by this task.

## Each physical tester

Record model, Android version, app version/code, install source, date and result. Pixel 7, Galaxy Z Flip5 and Fitbit Inspire 3 are the intended devices; their earlier results do not establish this build's Play pass.

| Check                | Expected observation                                                                                                                                          | Result / reproduction |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Fresh Play install   | Trifelle opens; no preview records appear automatically; app reports 0.32.1                                                                                   | Pending               |
| Offline first launch | Privacy and sample mode work; a fictional passphrase journal can be created without network                                                                   | Pending               |
| Preview transfer     | Export encrypted backup from preview; retain preview and backup; restore into Play app; compare dates, symptoms, medication records, attachments and settings | Pending               |
| Restore opt-ins      | Biometric setup, reminder delivery/detail and automatic sleep import require fresh choices; no unexpected notifications or sleep reads                        | Pending               |
| Save and reopen      | Edit a fictional entry; save; lock/unlock; close/reopen; reboot; saved data remains                                                                           | Pending               |
| Play update          | Install a later, higher-code build through the same track; existing journal and settings remain; no re-entry/import required                                  | Pending               |
| Notifications        | Grant permission explicitly; test discreet delivery while app is closed; verify each enabled Alerts type, disable/cancel, and deny-permission behavior        | Pending               |
| Health Connect       | Sync Inspire 3 through Fitbit; grant sleep only; import selected nights; test chosen-source import after unlock; revoke access                                | Pending               |
| Security             | Store screenshot/recents protection works; biometric success and passphrase fallback work; no private notes in notifications                                  | Pending               |
| Backup and exports   | New encrypted backup reopens on a disposable installation; selected PDF/CSV/attachments open in chosen external apps                                          | Pending               |
| Accessibility        | TalkBack, large text/display, reduced motion, keyboard and Flip5 folding remain usable                                                                        | Pending               |
| Recovery             | On a disposable journal, interruptions/low storage show a recoverable failure with the prior save intact                                                      | Pending               |

Do not uninstall a real journal or clear its storage to fix a signing mismatch. Keep the preview and a verified backup until transfer is complete. Background delivery timing, wearable import and accessibility require real observations; emulator checks do not fill these rows.

## Feedback record

Use: `build | device/OS | install source | check | pass/fail/not tested | fictional reproduction | fix/retest`. Do not attach real health records, passphrases or backups to public issues. Production access and a public launch decision remain separate from internal testing.
