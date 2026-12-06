# Multiple reminder days and clearer day 1 setup

December 6, 2026. Preview **0.33.0 / build 41**, journal format **12**.

## Feedback and behavior

The reported treatment reminder could not be saved without a day 1 date, but the field and generic error did not explain what that meant. A tester also requested days 14 and 29 in one reminder. The shared screenshot shows an empty treatment-start field; no tester journal was inspected or used as a fixture.

Custom recorded-period reminders already work from **one actual recorded start**. They do not require three starts, reviewed prediction history or a comparable-cycle setting. This is separate from experimental prediction eligibility. The form now states that explicitly and explains that a reminder saved without a start waits for a logged start.

The existing form now provides:

- **Choose day 1 from my treatment plan**, with a date field next to that choice. Day 1 is the date the user's own plan specifies, which can differ from their period start or today's date. Switching modes preserves each mode's draft date and never silently chooses today as treatment day 1.
- **Remind me on days**, accepting a comma-separated list such as `14, 29`. Days are normalized and sorted; one title, private note, time and delivery switch apply to the entire reminder. Pause/delete affect the whole reminder; dismiss/snooze affect only one occurrence.
- Plain-language counting: December 1 as day 1 gives December 14 as day 14 and December 29 as day 29. Day 29 is **28 calendar days after** day 1.
- Upcoming dates before saving, with an explicit distinction between dates and enabled phone delivery. Past times do not trigger catch-up notifications. Recorded-period repeats wait for new actual starts; treatment repeats use only the explicit interval.
- Field-specific explanations for missing day 1 and an interval too short to contain every selected day. Errors clear when the draft is corrected. No medication regimen, dose or treatment interval is inferred.

Appearance uses the previously approved form components and theme. There is no new palette, background or beautification proposal.

## Storage and scheduling

Format 12 replaces a reminder's single `day` with `days`. Format 11 reminders migrate to a one-element list while preserving reminder identity, title, notes, time, anchor, interval and pause state. Device opt-ins therefore still refer to the same reminder IDs. Existing dismissals and snoozes move to the corresponding day-specific occurrence key. Dispositions for already-deleted plans are dropped because they have no remaining schedule.

Each occurrence key includes the reminder, selected day and actual/treatment cycle start. This prevents completing day 14 from suppressing day 29. New recorded starts invalidate all occurrences anchored to the previous recorded cycle; treatment plans remain independent of logged periods. Editing/removing dates causes the existing reminder service to replace/cancel obsolete native notifications. Shared queue limits, renewal notices and discreet notification defaults remain unchanged; notes never enter notifications.

Lists contain 1–32 unique whole days in the range 1–366. Repeating treatment intervals must contain every selected day. This is a bounded scheduling feature, not medication guidance. Existing backup encryption is unchanged. **Back up before updating; after saving in 0.33.0, format-12 backups need 0.33.0 or later. Do not downgrade the updated journal.** Restore continues to reset device automation/detailed-notification choices.

## Validation

The domain/storage suite passes **375 tests**. New cases cover one-start/no-history behavior, multi-day date arithmetic and explicit recurrence, input normalization/bounds, separate snooze/dismissal, version-11 migration with preserved dispositions and IDs, encrypted old-backup migration and multi-day backup round-trips, and native-service rescheduling/pause/delete behavior. Existing unknown-format rejection tests now reject 13 and retain their other assertions.

Production/browser and packaged Android results are recorded in [validation](validation.md). A JavaScript bundle, browser layout check or emulator observation is not a physical-phone delivery pass. The current feedback does not establish a new consolidated Pixel/Samsung test result.

## Focused phone checks

1. Back up the existing journal; install the preview over the existing app. Confirm saved single-day reminders, notes and enabled switches remain intact. Check a previously dismissed or snoozed reminder does not reappear unexpectedly.
2. In **Your data → Alerts → Add cycle-day reminder**, choose a recorded-period basis. One recorded start should show usable dates without prediction-history setup. With no start, saving should be allowed and the reminder should wait.
3. Use a fictional treatment plan, choose its day 1 date and enter `14, 29`. Verify the displayed dates and save/reopen the reminder. A blank day 1 and a repeating interval shorter than 29 should give specific explanations.
4. Enable the reminder on the phone. Test an upcoming occurrence at a convenient time using fictional dates; confirm discreet delivery, independent completion/snooze, and cancellation after editing, pausing or deleting. A date preview alone does not prove delivery.
5. Export/restore a backup on a disposable installation. Confirm both days and notes remain, with delivery and detailed wording requiring fresh opt-in.

Play distribution, business/account verification and the broader physical-phone checklist remain separate release work.
