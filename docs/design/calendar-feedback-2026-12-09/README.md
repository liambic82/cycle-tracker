# Calendar, daily flow and history proposal

**December 9, 2026 — approved by the owner.** The owner replied “Approved” to this concrete proposal. Implementation is tracked in the [0.36.0 review](../../calendar-feedback-2026-12-09.md). The prototype and findings below record the original review against **0.35.1 / build 44**, before implementation. Clover did not identify the installed version in her feedback; it is not a full phone-validation pass.

The proposal retains the existing plum palette, feminine clover identity, serif wordmark, sans-serif content and light/dark appearance. It does not introduce themes or backgrounds. The owner's [design-approval rule](../../../AGENTS.md) applies to this layout change.

## Review

Run `node scripts/serve-calendar-feedback-proposal.mjs`, then open **http://127.0.0.1:4186/**. The loopback server exposes only the explicit prototype-resource allowlist. The prototype uses a fixed fictional date of December 9, 2026 and memory-only selections. Its Save button explicitly states that no journal was changed. It does not import, encrypt, save, send or export health data.

![Three-screen review](review-board.png)

- [Today selected on opening](home-today.png)
- [A different day selected](home-selected.png)
- [Individual period-day flow](period.png)
- [Newest-first charts](history.png)
- [Calendar history](archive.png)
- [Desktop](desktop.png)
- [Dark appearance](dark.png)
- [Narrow, enlarged text](large-text.png)

## Proposed behavior

1. **Home defaults to now.** A fresh app session opens Calendar in the current month with today selected. Today always retains its own outline/dot when a different day is selected. Returning from an editor, another tab or a brief background interruption preserves the deliberate selection; Today restores the current date. Notification taps still take priority and open Alerts after unlock. Resetting presentation must not invent or alter a health entry.
2. **Three months on Home, one grid at a time.** Month offers last, current and next month. It never inserts older months while the user scrolls toward the header. There is one normal vertical page scroll. **Calendar history** opens a separate month/year browser with an explicit return action; all older dates, year views and date lookup remain reachable. It is distinct from the existing **Your history** charts tab. Relative months must work across year boundaries, not be hard-coded to the sample November/December/January.
3. **Two cycle-day readings.** The summary labels **Today** and **Selected**, each with its own date/count. The selected count comes from that date's preceding recorded period start. A date before any known start or in the future shows **Cycle day unknown**; no predicted count or hormone level is substituted.
4. **Select a date, then Add Details.** This proposal changes a date tap from immediately opening the editor to selecting the date and updating the summary. **Add Details**, beside Add period, opens the existing editor for that selected date. The explicit button avoids unwanted editor openings while browsing. Existing editor sections and privacy/save behavior remain. This interaction change is part of the requested approval, not already implemented.
5. **Flow for each day in Add Period.** Keep the start/finish shortcut and start-only option. After choosing dates, show one optional flow selector for each included day: **Bleeding · level not set**, **Light**, **Medium**, **Heavy**. Different days can have different values before one Save. Unknown intensity remains unspecified bleeding. The existing detailed date picker may expand from the compact date controls; browser date inputs here demonstrate the fields, not a new required native dependency. The prototype caps rendering at 31 days only; production must retain the existing supported range and handle long lists without a nested scroll trap.
6. **Keep the observation; clarify its label.** Rename user-facing **No flow / None** to **No bleeding** in flow selectors, legends, accessibility descriptions and human-readable summaries. Keep **Not logged** as unknown and **Bleeding · level not set** as known bleeding without an intensity. Spotting and No bleeding remain available in the daily editor; they are not intensity choices for bulk recording a bleeding span. Do not silently turn unknown days into no-bleeding days or reinterpret existing serialized `none` values.
7. **Newest chart columns on the left.** Both Cycle length and Bleeding duration start with the most recent cycle; scrolling right reveals older cycles. Keep each value paired with its date/year and preserve missing/incomplete values as dashes, never zero. Reduce normal chart column spacing from the current 74-pixel pitch (62 + 12) to approximately 56 pixels (52 + 4), keeping 36-pixel bars; text scaling can widen columns. Summary calculations still use the existing full history. Detailed observations, symptom and sleep lists already run newest first and must not be reversed accidentally. Each cycle's internal daily flow timeline keeps its natural day-1-to-end chronology.

## Findings in the current app

- `Calendar.tsx` initializes its first visible month and year from persisted `journal.selectedDate`. Today already has a subtle outline, but it can be outside the month restored at startup.
- The same component's upward-scroll handler calls `prepend()` near the first month, adds three earlier months and compensates the scroll offset. This can keep moving calendar content ahead of the header the user is trying to reach. The proposal removes that automatic expansion from Home.
- `PeriodRangeEditor.tsx` holds one `flow` value for the whole range. `applyPeriodRange` preserves existing detailed observations and rejects conflicts atomically. Per-day input is a new capability; preserve those protections while adding it.
- The home summary uses today's cycle day, not the selected date. `cycleDayLookup` already provides the appropriate recorded-date lookup and returns unknown for future dates.
- `History.tsx` renders its last 12 cycle points oldest first. Its two column charts share the same `TrendChart`, so their presentation can be updated consistently without reversing domain history.
- Explicit no-bleeding data is already distinguished from missing logs by `flowRecorded`. Renaming is a presentation change, not a schema migration or a claim that a period consists of no bleeding. Period bleeding occupies part of the overall menstrual cycle; the [Office on Women's Health overview](https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle) describes that distinction and tracking of bleeding days/intensity (reviewed December 9, 2026).

## Verification and boundaries

Browser inspection confirms today's default selection, different-date cycle count, unknown future-date count, Today reset, three home months, reachable page top without growth, independent flow choices, start-only with a blank finish, the explicit non-saving boundary, newest-first chart labels, keyboard scrolling to older columns and archive month/year/back navigation. All four screens fit 320-pixel enlarged/dark, 390-pixel phone and 1365-pixel desktop widths without document-wide horizontal overflow. Chart overflow stays within its intentional horizontal scroll region. No browser errors occurred. Screenshots were inspected; the composite is a browser rendering of the three proposal screenshots.

Evidence is retained under ignored `artifacts/qa/calendar-feedback-proposal/`. These are prototype checks, not production app, native Android, TalkBack, folding or phone-validation results. Production source and dependencies are untouched; no production build or domain/storage test rerun is represented here.

## Implementation acceptance after approval

- Cover cold-session initialization, returning from day editing, logo navigation, notification-open routing, midnight/month rollover, month/year/date jumps, Android Back and reachable header behavior. Preserve drafts and the existing privacy/lock boundaries.
- Compute both counts from recorded starts, including sparse history and past/future selections. Do not change predictions, fertility alerts or hormone-guide claims.
- Apply per-day period choices in one validated update. Prepopulate existing daily values; preserve untouched flow, symptom, medication, sleep, note and attachment data. Only explicitly changed day values may replace existing intensity. Existing conflicts must abort the operation without partial writes. Keep duplicate handling, boundary validation, start-only behavior and journal-size limits. Reuse the current per-day storage fields; do not migrate data solely for labels or UI state.
- Keep chart statistics/units/provenance, unknown-versus-zero semantics, date/value associations and bounded rendering. Keep daily timelines chronological even though whole-cycle columns are newest first.
- Run `pnpm check` for the period-range/domain changes, `pnpm typecheck` and the production web/Android exports for UI work, then visual/native navigation checks at normal/enlarged text, light/dark, narrow phone and desktop sizes. Physical Pixel/Flip5 checks remain separate. Build and hand off a versioned preview only after implementation; a store build remains deferred.
