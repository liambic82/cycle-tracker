# Local split installation and release preparation

December 4, 2026. **0.32.1 / code 40 is unchanged.** This milestone tests device-specific APK sets from the verified store AAB and prepares the Play handoff. No Play app, release track or public website was created or published.

## Installation evidence

| Target                                               | Package selection                     | Observed result                                                                                                                     |
| ---------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| AOSP Android 8 / API 26, x86_64, 4 KB pages          | Base, English, x86_64 and xxhdpi APKs | Installation over the existing universal APK succeeds; exact journal retained; encrypted backup, cold reopen and secure window pass |
| Google APIs Android 15 / API 35, x86_64, 16 KB pages | Base, English, x86_64 and xxhdpi APKs | Same checks pass with both 16 KB compatibility fallback properties disabled                                                         |

These are the disposable profiles and fictional journals from the [compatibility milestone](android-compatibility-2026-12-04.md). Bundletool 1.18.3 read each running emulator's actual device specification, generated an upload-key-signed archive, and installed it through `install-apks`. Every installed base/config APK SHA-256 matched its generated counterpart. Every part passed signature verification against the existing upload certificate and `zipalign -c -P 16 4`.

Both installations replace **0.32.1 universal with 0.32.1 splits** using the same package/certificate. They test a packaging transition, not a new-version Play update or a clean Play install. The previous 0.32.0 → 0.32.1 universal update remains separately recorded. No app data was cleared, no preview was uninstalled, and no share recipient was selected.

For each target, the script:

1. Guards the exact disposable AVD, root/API/page size, release package and known fictional journal pointer.
2. Records the complete encrypted journal before installation; verifies its pointer remains identical afterward.
3. Opens the actual app, unlocks with the fictional passphrase and finds the retained note.
4. Exports an encrypted backup, restarts and unlocks again, and verifies temporary export cleanup.
5. Checks production `FLAG_SECURE`, absence of the internet permission and absence of app crash evidence in the captured run.
6. Opens before/after/exported journals with the portable reader and compares **complete journal objects**, not just record counts. Both targets match exactly; before/after encrypted bytes also match.

## Artifact identity

| Artifact                                   | SHA-256                                                            |
| ------------------------------------------ | ------------------------------------------------------------------ |
| Source `trifelle-0.32.1-upload.aab`        | `071cda894ae75d725ced0c6fd24b2bc0c2a7971c63c881f5038f33e0eb66b200` |
| Prior universal APK                        | `4032f0e0560a39f3bfe2c8e6f2290dc3e4d824ae807be1d0fc749e8b3294bca4` |
| `trifelle-0.32.1-upload-splits-api26.apks` | `a4b56fa8dd21aa3c45cf952be1aaf95ef631996097925721fb94673ec13e9e4d` |
| `trifelle-0.32.1-upload-splits-16k35.apks` | `10d80c031ab33add4de4b248f7eef703f9d399af6c39fff9c80395a9e251d6bf` |

Archives remain under ignored `artifacts/android-store/`. Device specifications, installed split hashes, signature output, UI hierarchies, package/window state, logs, fictional vaults and `completed.json` remain under ignored `artifacts/qa/play-splits/`. `portable-comparison.json` records exact journal equality for both profiles. Public documentation contains no credentials or real journal records.

The first Android 15 boot stalled before ADB became available; the exact task emulator was stopped and restarted without clearing data. The subsequent run completed. The existing temporary host scheduling helper was used. This is environment recovery, not a measured app performance change.

## Reproduction

Start the retained profiles as documented in the compatibility record, apply their host scheduling helper, wait for `sys.boot_completed=1`, and use `adb root`. Use actual SDK/JDK paths below:

```powershell
java -jar .tools/bundletool-all-1.18.3.jar get-device-spec --adb='<SDK>/platform-tools/adb.exe' --device-id=emulator-5586 --output=artifacts/qa/play-splits/16k-device.json
./scripts/validate-store-bundle.ps1 -Bundle artifacts/android-store/trifelle-0.32.1-upload.aab -DeviceSpec artifacts/qa/play-splits/16k-device.json -DeviceName 16k35
python scripts/android-compatibility-qa.py --profile 16k --apk artifacts/android-store/trifelle-0.32.1-upload-bundletool-universal.apk --phase splits --split-apks artifacts/android-store/trifelle-0.32.1-upload-splits-16k35.apks
./scripts/pnpm.ps1 exec node --experimental-strip-types scripts/check-android-compatibility.mjs --splits --profile 16k
```

For Android 8 use serial `emulator-5582`, profile/device name `api26` and its own specification/archive. Preserve existing spec/archive files; choose a new output name when regenerating. The harness can recheck the identical installed split set, but intentionally refuses an unrelated installed app or changed journal. Do not reuse its original universal-only phases after installing splits without preparing a separate known baseline.

## Release preparation and limits

The [submission handoff](play-submission-handoff.md) records a read-only inspection of the live Console, current policy sources, the account-wide February 1, 2027 trader deadline, draft declarations and concrete next steps. The owner selected **9.99** and broad availability; the handoff assumes a USD base price, with supported paid markets and localized prices to be reviewed in Console. Business registration/verification remains outstanding and acknowledged by the owner.

The current support-site ZIP replaces the obsolete 0.25.0 package with the December 4 policy, including Alerts. Its allowlisted files, relative links/anchors, absence of external page dependencies, generated-policy parity and ZIP content hashes are checked. No visual redesign is included. Approved store artwork retains its 0.27.1 capture provenance.

No app/domain/storage changes were made, so the existing 369-check app result is not reported as newly rerun. New work is verified through the two native installation runs, portable journal comparisons, script syntax/format checks and packaging checks.

The unmodified Windows checkout uses `core.autocrlf=true`; plain `pnpm format:check` reported CRLF-only differences in 238 existing files. `prettier --check . --end-of-line auto` passes across the repository, and changed Markdown/JavaScript files were formatted with the normal configuration. No unrelated files were rewritten.

Verified public handoff artifacts:

| Artifact                                                           | Bytes  | SHA-256                                                            |
| ------------------------------------------------------------------ | ------ | ------------------------------------------------------------------ |
| `artifacts/site/trifelle-support-site-0.32.1.zip`                  | 8,705  | `fb0c8f43f240d1e324c2d223338ac824101bcf002145bf0b79390ade8adbc110` |
| `artifacts/store-materials/trifelle-release-handoff-0.32.1-r1.zip` | 13,333 | `6c396b0544eea33b7f7065ddaa80cedc57fec9bc56bb7682be69520880e838c9` |

Both contain per-file hash manifests. The document ZIP preserves links among included documents and points other repository references to their GitHub source. Earlier draft archives remain untouched; the `r1` file above is the final handoff for this milestone.

**Still untested here:** clean Play installation, Play App Signing delivery, a higher-version Play update, preview-to-Play transfer, Play pre-launch results, physical ARM64/16 KB behavior, biometrics, TalkBack, wearable access and OEM reminder delivery. Follow the [Play installation checklist](play-installation-checklist.md); none of its pending phone rows are filled by emulator evidence. No new preview APK or version bump is needed for this tooling/documentation milestone.
