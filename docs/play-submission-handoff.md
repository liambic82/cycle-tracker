# Trifelle submission handoff

Prepared December 4, 2026. **Pre-release 0.32.1 / code 40; no public launch or 1.0 decision.** This file gathers the concrete package and copy for the next Play Console session. It is not a submitted declaration or proof of Play installation.

## Current package

| Item                        | Value                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| App / publisher             | Trifelle / Plowden Digital                                                                                   |
| Support and privacy contact | plowdendigital.apps@gmail.com                                                                                |
| Production package          | `com.liambic.cycletracker`                                                                                   |
| AAB                         | `artifacts/android-store/trifelle-0.32.1-upload.aab`                                                         |
| Bytes                       | 61,371,088                                                                                                   |
| SHA-256                     | `071cda894ae75d725ced0c6fd24b2bc0c2a7971c63c881f5038f33e0eb66b200`                                           |
| Upload certificate SHA-256  | `8de0364d01ee09b7f1343a535229393a5beeaf5ce3cace4b756b072de5843ede`                                           |
| Minimum / target            | Android 8/API 26 / API 36                                                                                    |
| Intended purchase model     | 9.99 upfront, owner-selected December 4; USD assumed as base currency; widest feasible paid-app availability |

This is the same AAB checked in the [compatibility record](android-compatibility-2026-12-04.md). Local test APKs use the upload certificate. Play App Signing and the resulting certificate must be recorded separately. Credential recovery is described in the [build guide](android-store-build.md#identities-and-signing); copying the DPAPI file alone does not make a portable password backup.

## Account inspection on December 4

The signed-in Console home shows **Personal account**, one existing production app (Worthward), and no Trifelle app entry. No account, payments, app, track or declaration was changed. The account-wide banner requires a trader-status declaration by **February 1, 2027**. Worthward's production status does not establish Trifelle eligibility or testing completion. Private account identifiers are deliberately omitted. The owner acknowledged that Plowden Digital still needs business registration before publishing Trifelle; no particular legal structure has been selected here.

- Google's [account policy](https://support.google.com/googleplay/android-developer/answer/10788890?hl=en), rechecked December 4, still requires organization registration for health apps. Trifelle's period/sleep/wellbeing features fall within its [health categories](https://support.google.com/googleplay/android-developer/answer/13996367?hl=en). The previously reported publisher name alone is not verified organization identity.
- The [conversion route](https://support.google.com/googleplay/android-developer/answer/16260648?hl=en) needs a verified organization website, organizational payments profile and identity details, normally including D-U-N-S. It affects the shared account. The owner must choose the business identity/route; do not invent incorporation details. Google states a 72-hour wait after conversion before new-app submission.
- The [trader declaration](https://support.google.com/googleplay/android-developer/answer/17594752) is a separate account task. If declaring as a trader, Google also requires app terms-of-service URLs and a legal self-certification. Trifelle has privacy/support pages but **no approved app terms yet**. Prepare those with the chosen business identity, markets and paid-app terms before this declaration; do not select a legal status or accept a commitment on the owner's behalf.
- Google's [new personal-account testing requirement](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) still specifies 12 opted-in testers for 14 continuous days before applying for production. Check the actual Trifelle dashboard after account setup/conversion. This does not replace health-app account requirements and does not imply a new closed test has started.

## Ready copy and assets

Use [listing copy](play-listing-draft.md), [reviewer walkthrough](android-store-build.md#reviewer-walkthrough) and the [installation checklist](play-installation-checklist.md). The listing already describes Alerts, local storage, Health Connect prerequisites, closed-app import limits and the medical/contraception disclaimer.

Suggested internal release notes (under 500 characters):

> Trifelle preview 0.32.1: private period and wellbeing journaling, encrypted backups, optional wearable sleep import, and configurable local Alerts. The clover logo returns to Calendar. Predictions are experimental, not medical advice or contraception guidance. Please test installation, backup transfer, reminders and sleep permissions with fictional records.

Use the approved [Clover & cream artwork](design/play-store-2026-10-31/android/README.md) and original icon. Its six real Android screenshots retain their **0.27.1** provenance. They do not show the later Alerts screen; no screenshot refresh or new design is claimed. Recheck their depicted controls against the final submitted build; do not label them as 0.32.1 captures.

`scripts/package-play-handoff.py` packages allowlisted current public pages and this release copy, with per-file SHA-256 manifests. It refuses to replace different existing archives. The public-site ZIP is `artifacts/site/trifelle-support-site-0.32.1.zip`; it supersedes the old 0.25.0 site ZIP. It contains no app binary, journal, analytics, credentials or signing files. Hosting/provider disclosure and anonymous HTTPS verification remain undone; do not put a placeholder policy URL into Console.

## Declaration worksheet — review against the actual Console

| Topic                       | Prepared position / remaining choice                                                                                                                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| App access                  | No online account or shared credentials. Offline sample mode; reviewer can create their own disposable passphrase journal. Health Connect requires a compatible source app with sleep records.                                                                                                   |
| Ads                         | No advertising or ad SDKs in the audited package.                                                                                                                                                                                                                                                |
| Health features             | Declare period/symptom tracking, sleep, medication recording/reminders and applicable medical-record storage. No diagnosis, test interpretation, treatment recommendations or human-subject research. Use actual form categories.                                                                |
| Health permissions          | Read sleep and optional older history only. No writes, background health reads or direct Fitbit account access. Prepared purpose below.                                                                                                                                                          |
| Data safety                 | Candidate: journal processing stays on-device; no app/SDK off-device collection or non-user-directed sharing. Apply Google's current definitions to optional email support and user-directed exports when completing the actual form. Do not claim the publisher never receives any information. |
| Privacy                     | Current in-app/native policy works offline. Public policy/support hosting, provider details and the exact verified HTTPS URL remain open.                                                                                                                                                        |
| Audience and content rating | Owner-selected audience and accurate questionnaire still required; no invented age rating. Health/sexual-health observations are part of the app.                                                                                                                                                |
| Pricing and countries       | Owner chose 9.99 and as many countries as feasible. Assume USD base; review supported paid-app countries, localized prices and applicable trader/terms requirements in Console before enabling distribution. No price or market settings have been changed.                                      |

Sleep-permission purpose:

> Trifelle lets users review sleep sessions and stages alongside their period and wellbeing journal. Users choose which nights to copy, or separately enable imports from a chosen source when they unlock. Read access to older sleep history supports the optional 90/365-day import ranges. Imported copies stay in the local encrypted journal and can be removed by the user. Trifelle does not write Health Connect data or read it while locked or in the background.

The [Android health-permission guidance](https://support.google.com/googleplay/android-developer/answer/12991134?hl=en) was rechecked December 4. These are draft answers; permission approval, pre-launch results and final Console declarations are not complete. Assistant-led prediction review and the explicit disclaimer remain the project approach; no external statistical or clinical sign-off is added.

## Next execution order

1. Resolve organization identity/conversion and trader/terms choices for the shared publisher account.
2. Arrange portable upload-key recovery; choose policy hosting and verify the published HTTPS pages. Finalize audience and eligible markets; enter the owner-selected 9.99 base price with currency/local-price review.
3. Create Trifelle, configure Play App Signing, complete the necessary setup and upload the verified AAB to the internal track.
4. Record actual Play installs, preview-backup transfer, a later Play-delivered update and pre-launch findings using the checklist. Complete the physical Pixel/Samsung/Fitbit pass.
5. Satisfy Trifelle's displayed production-access requirements; obtain the owner's public-release decision separately.
