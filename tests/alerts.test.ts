import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays } from '../src/domain/dates.ts';
import { emptyEntry, emptyJournal, parseJournal } from '../src/domain/journal.ts';
import {
  ALERT_IDS,
  alertForecast,
  alertOccurrences,
  defaultAlerts,
  disposeAlert,
  localAlertTime,
  parseAlerts,
  parseCycleReminder,
  saveAlertSettings,
  type CycleReminder,
} from '../src/domain/alerts.ts';
import { planReminders, reminderContent } from '../src/domain/reminders.ts';
import { resetRestoredAutomation } from '../src/domain/journalPreferences.ts';
import { ReminderService, type ReminderBackend } from '../src/data/reminderService.ts';
import type { Reminder } from '../src/domain/reminders.ts';

process.env.TZ = 'America/New_York';
const anchor = '2026-12-01';
function history(lengths = [28, 28, 28, 28, 28, 28], start = anchor) {
  const j = emptyJournal(start);
  let day = start;
  j.entries[day] = { ...emptyEntry(), flow: 'medium', flowRecorded: true, periodStart: true };
  for (const n of [...lengths].reverse()) {
    day = addDays(day, -n);
    j.entries[day] = { ...emptyEntry(), flow: 'medium', flowRecorded: true, periodStart: true };
  }
  j.preferences.alerts = { ...defaultAlerts(), context: 'comparable', complete: true };
  return j;
}
const cycle = (patch: Partial<CycleReminder> = {}): CycleReminder => ({
  id: 'cycle-test',
  title: 'Private HRT plan',
  notes: 'Private prescribed instructions',
  day: 14,
  time: '08:00',
  basis: 'period',
  anchor,
  createdOn: '2026-12-04',
  repeat: true,
  interval: null,
  paused: false,
  ...patch,
});
const now = () => new Date(2026, 11, 4, 8);

test('v10 migration creates disabled, unreviewed alert defaults without disturbing existing plans', () => {
  const j = emptyJournal(anchor);
  j.personalReminders = [
    {
      id: 'personal-care',
      title: 'Care',
      kind: 'custom',
      startsOn: anchor,
      endsOn: null,
      time: '09:00',
      everyDays: 1,
      paused: false,
      completed: [],
    },
  ];
  const old = JSON.parse(JSON.stringify(j));
  old.version = 10;
  delete old.preferences.alerts;
  const parsed = parseJournal(old);
  assert.equal(parsed.version, 11);
  assert.deepEqual(parsed.preferences.alerts, defaultAlerts());
  assert.deepEqual(parsed.personalReminders, j.personalReminders);
  assert.equal(planReminders(parsed, [], now()).notifications.length, 0);
  assert.equal(planReminders(parsed, ['personal-care'], now()).count, 30);
});

test('hand-calculated period and fertility dates respect day-one counting', () => {
  const j = history(),
    original = JSON.stringify(j);
  const f = alertForecast(j, '2026-12-04').forecast!;
  assert.equal(f.expected, '2026-12-29');
  assert.deepEqual(f.fertile, { from: '2026-12-09', through: '2026-12-14' });
  assert.equal(f.basis, 'history');
  const occurrences = alertOccurrences(j, '2026-12-04');
  assert.deepEqual(
    occurrences.map((o) => [o.id, o.date]),
    [
      [ALERT_IDS.fertility, '2026-12-08'],
      [ALERT_IDS.period, '2026-12-26'],
      [ALERT_IDS.checkin, '2027-01-03'],
    ],
  );
  assert.equal(JSON.stringify(j), original);
});

test('logging check-in survives the preparation window expiring without rolling a cycle forward', () => {
  const j = history();
  assert.equal(alertForecast(j, '2027-01-02').forecast!.expected, '2026-12-29');
  assert.deepEqual(
    alertOccurrences(j, '2027-01-02').map((o) => [o.kind, o.date]),
    [['checkin', '2027-01-03']],
  );
  const notification = planReminders(j, [ALERT_IDS.checkin], new Date(2027, 0, 2, 8))
    .notifications[0]!;
  assert.equal(notification.at, new Date(2027, 0, 3, 9).getTime());
  assert.equal(planReminders(j, [ALERT_IDS.checkin], new Date(2027, 0, 4, 8)).count, 0);
  assert.equal(alertForecast(j, '2027-03-02').forecast, null);
});

test('few intervals are explicitly provisional; an assumption needs a start and never supplies fertility', () => {
  const j = history([27, 30]);
  const f = alertForecast(j, anchor).forecast!;
  assert.equal(f.days, 29);
  assert.equal(f.basis, 'limited');
  assert.equal(f.fertile, null);
  const single = history([]);
  assert.equal(alertForecast(single, anchor).forecast, null);
  single.preferences.alerts.assumedDays = 28;
  assert.equal(alertForecast(single, anchor).forecast!.basis, 'assumption');
  assert.equal(alertForecast(single, anchor).forecast!.expected, '2026-12-29');
  assert.equal(alertForecast(single, anchor).forecast!.fertile, null);
  single.entries = {};
  assert.equal(alertForecast(single, anchor).forecast, null);
});

test('a long explicit cycle retains its five-day logging check-in through the scheduled day', () => {
  const j = history([]);
  j.preferences.alerts.assumedDays = 90;
  assert.equal(alertForecast(j, '2027-03-06').forecast!.expected, '2027-03-01');
  assert.deepEqual(
    alertOccurrences(j, '2027-03-06').map((o) => [o.kind, o.date]),
    [['checkin', '2027-03-06']],
  );
  assert.equal(planReminders(j, [ALERT_IDS.checkin], new Date(2027, 2, 6, 8)).count, 1);
  assert.equal(alertForecast(j, '2027-03-07').forecast, null);
});

test('context, incomplete review, future starts and recorded observations withhold all forecasts', () => {
  for (const context of ['unknown', 'hormonal', 'pregnancy', 'changing'] as const) {
    const j = history();
    j.preferences.alerts.context = context;
    assert.equal(alertForecast(j, '2026-12-04').forecast, null);
  }
  const incomplete = history();
  incomplete.preferences.alerts.complete = false;
  assert.equal(alertForecast(incomplete, anchor).forecast, null);
  const future = history();
  future.entries['2026-12-10'] = { ...emptyEntry(), periodStart: true };
  assert.equal(alertForecast(future, '2026-12-04').forecast, null);
  const observed = history();
  observed.entries['2026-12-03'] = emptyEntry();
  observed.entries['2026-12-03']!.dailyDetails.pregnancyTest = 'positive';
  assert.equal(alertForecast(observed, '2026-12-04').forecast, null);
});

test('limited-history and fertility paths cannot evade variability, unsupported intervals or poor fit', () => {
  for (const lengths of [
    [13],
    [91],
    [20, 40],
    [28, 28, 28, 28, 28, 56],
    [20, 20, 20, 34, 34, 34],
  ]) {
    const j = history(lengths);
    j.preferences.alerts.assumedDays = 28;
    assert.equal(alertForecast(j, anchor).forecast, null, String(lengths));
  }
  for (const lengths of [
    [23, 23, 23, 23, 23, 23],
    [39, 39, 39, 39, 39, 39],
    [24, 32, 24, 32, 24, 32],
  ]) {
    const f = alertForecast(history(lengths), anchor).forecast!;
    assert.ok(f);
    assert.equal(f.fertile, null);
  }
});

test('past date changes do not fire an immediate backlog and a new start cancels the old anchor', () => {
  const j = history();
  const original = planReminders(
    j,
    [ALERT_IDS.period, ALERT_IDS.checkin, ALERT_IDS.fertility],
    new Date(2026, 11, 28, 12),
  );
  assert.equal(original.count, 1); // only the January logging check-in remains
  j.entries['2026-12-28'] = { ...emptyEntry(), periodStart: true };
  const occurrences = alertOccurrences(j, '2026-12-28');
  assert.ok(occurrences.every((o) => o.anchor === '2026-12-28'));
  assert.ok(occurrences.every((o) => o.date !== '2027-01-03'));
  assert.ok(
    planReminders(j, Object.values(ALERT_IDS), new Date(2026, 11, 28, 12)).notifications.every(
      (o) => o.at > new Date(2026, 11, 28, 12).getTime(),
    ),
  );
});

test('optional preparation follow-up is distinct and does not double a one-day lead', () => {
  const j = history();
  j.preferences.alerts.followup = true;
  assert.deepEqual(
    alertOccurrences(j, anchor)
      .filter((o) => o.kind === 'period')
      .map((o) => o.date),
    ['2026-12-26', '2026-12-28'],
  );
  j.preferences.alerts.leadDays = 1;
  assert.equal(alertOccurrences(j, anchor).filter((o) => o.kind === 'period').length, 1);
});

test('cycle-day reminders use real starts, work with HRT context and cancel an old cycle', () => {
  const j = history();
  j.preferences.alerts.context = 'hormonal';
  j.preferences.alerts.cycles = [cycle()];
  const [o] = alertOccurrences(j, '2026-12-04');
  assert.equal(o!.date, '2026-12-14');
  assert.equal(o!.anchor, anchor);
  j.entries['2026-12-10'] = { ...emptyEntry(), periodStart: true };
  assert.equal(alertOccurrences(j, '2026-12-10')[0]!.date, '2026-12-23');
  j.preferences.alerts.cycles[0]!.repeat = false;
  assert.equal(alertOccurrences(j, '2026-12-10').length, 0);
  j.entries = {};
  assert.equal(alertOccurrences(j, '2026-12-10').length, 0);
});

test('treatment schedule stays independent of recorded or predicted cycles and supports explicit intervals', () => {
  const j = history();
  j.preferences.alerts.context = 'hormonal';
  j.preferences.alerts.cycles = [cycle({ basis: 'treatment', anchor: '2026-11-25', interval: 28 })];
  assert.deepEqual(
    alertOccurrences(j, '2026-12-01').map((o) => o.date),
    ['2026-12-08', '2027-01-05'],
  );
  j.entries['2026-12-05'] = { ...emptyEntry(), periodStart: true };
  assert.deepEqual(
    alertOccurrences(j, '2026-12-05').map((o) => o.date),
    ['2026-12-08', '2027-01-05'],
  );
  assert.deepEqual(
    alertOccurrences(j, '2026-12-24').map((o) => o.date),
    ['2027-01-05', '2027-02-02'],
  );
  assert.throws(
    () => parseCycleReminder(cycle({ basis: 'treatment', interval: 7, day: 14 })),
    /interval/,
  );
});

test('day-one, leap-day, year-end and supported-calendar edges use calendar arithmetic', () => {
  for (const [start, day, want] of [
    ['2028-02-28', 2, '2028-02-29'],
    ['2026-12-31', 2, '2027-01-01'],
    ['2026-12-01', 1, '2026-12-01'],
    ['2199-12-20', 10, '2199-12-29'],
  ] as const) {
    const j = emptyJournal(start);
    j.preferences.alerts.cycles = [
      cycle({ basis: 'treatment', anchor: start, day, repeat: false }),
    ];
    assert.equal(alertOccurrences(j, start)[0]!.date, want);
  }
});

test('dismissal and explicit snooze apply only to their current source occurrence', () => {
  let j = history();
  j = disposeAlert(j, `alert-period:${anchor}`, { date: '2026-12-27', time: '10:30' }, now());
  assert.equal(
    alertOccurrences(j, '2026-12-04').find((o) => o.kind === 'period')!.date,
    '2026-12-27',
  );
  j = disposeAlert(j, `alert-period:${anchor}`, null, now());
  assert.ok(!alertOccurrences(j, '2026-12-04').some((o) => o.kind === 'period'));
  assert.throws(
    () => disposeAlert(j, `alert-checkin:${anchor}`, { date: '2026-12-03', time: '09:00' }, now()),
    /future/,
  );
  j.entries['2026-12-28'] = { ...emptyEntry(), periodStart: true };
  assert.ok(
    alertOccurrences(j, '2026-12-28').some((o) => o.kind === 'period' && o.anchor === '2026-12-28'),
  );
  assert.ok(!alertOccurrences(j, '2026-12-28').some((o) => o.anchor === anchor));
});

test('notifications are generic by default and opt-in detail never includes private notes', () => {
  const j = history();
  j.preferences.alerts.cycles = [cycle()];
  const generic = planReminders(j, ['cycle-test'], now());
  assert.ok(!JSON.stringify(generic).includes('Private'));
  assert.ok(!JSON.stringify(generic).includes('cycle-test'));
  j.preferences.alerts.showDetails = true;
  const detailed = planReminders(j, ['cycle-test'], now());
  assert.equal(detailed.notifications[0]!.content!.title, 'Private HRT plan');
  assert.ok(!JSON.stringify(detailed).includes('Private prescribed instructions'));
  assert.notEqual(detailed.notifications[0]!.id, generic.notifications[0]!.id);
  assert.match(reminderContent('dose').body, /Open your journal/);
});

test('same-time alerts share one discreet notification and all types share the queue limit', () => {
  const j = history();
  j.preferences.alerts.showDetails = true;
  j.preferences.alerts.cycles = [cycle({ day: 26, time: '09:00' })];
  const merged = planReminders(j, [ALERT_IDS.period, 'cycle-test'], now());
  assert.equal(merged.count, 1);
  assert.equal(merged.notifications[0]!.content, undefined);
  j.personalReminders = Array.from({ length: 4 }, (_, i) => ({
    id: `personal-${i}`,
    title: 'Private care',
    kind: 'custom' as const,
    startsOn: anchor,
    endsOn: null,
    time: `${String(i + 10).padStart(2, '0')}:00`,
    everyDays: 1,
    paused: false,
    completed: [],
  }));
  const crowded = planReminders(
    j,
    [...Object.values(ALERT_IDS), ...j.personalReminders.map((p) => p.id)],
    now(),
  );
  assert.equal(crowded.count, 60);
  assert.equal(crowded.notifications.length, 61);
  assert.ok(
    crowded.refreshAt! <=
      crowded.notifications.filter((n) => n.kind === 'dose').at(-1)!.at + 86400000,
  );
});

test('dates outside the 30-day queue get a refresh notice, not a false queued alert', () => {
  const j = history();
  const result = planReminders(j, [ALERT_IDS.checkin], now());
  assert.equal(result.count, 0);
  assert.equal(result.notifications.length, 1);
  assert.equal(result.notifications[0]!.kind, 'refresh');
  assert.equal(result.refreshAt, new Date(2027, 0, 2, 23, 59).getTime());
});

test('custom calendar times respect DST rather than adding 24-hour increments', () => {
  const j = emptyJournal('2026-03-07');
  j.preferences.alerts.cycles = [
    cycle({ basis: 'treatment', anchor: '2026-03-07', day: 1, interval: 1, time: '08:00' }),
  ];
  const pending = planReminders(j, ['cycle-test'], new Date(2026, 2, 7)).notifications.filter(
    (n) => n.kind === 'dose',
  );
  assert.equal(pending[1]!.at - pending[0]!.at, 23 * 3600000);
  assert.equal(localAlertTime('2026-03-08', '02:30'), new Date(2026, 2, 8, 3, 30).getTime());
});

test('custom-only plans beyond the horizon or capacity retain a renewal notice', () => {
  const j = history();
  j.preferences.alerts.cycles = [cycle({ day: 60 })];
  const later = planReminders(j, ['cycle-test'], now());
  assert.equal(later.count, 0);
  assert.ok(later.refreshAt);
  j.preferences.alerts.cycles = [
    cycle({ basis: 'treatment', anchor: '2027-02-01', day: 14, interval: 60 }),
  ];
  assert.ok(planReminders(j, ['cycle-test'], now()).refreshAt);
  j.preferences.alerts.cycles = Array.from({ length: 70 }, (_, i) =>
    cycle({
      id: `cycle-${i}`,
      day: 5,
      time: `${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
    }),
  );
  const crowded = planReminders(
    j,
    j.preferences.alerts.cycles.map((p) => p.id),
    now(),
  );
  assert.equal(crowded.count, 60);
  assert.equal(crowded.notifications.length, 61);
  assert.ok(crowded.refreshAt);
});

test('settings reject invalid automation and backups retain definitions but reset detailed delivery wording', () => {
  for (const patch of [
    { leadDays: 0 },
    { checkDays: 31 },
    { fertilityLeadDays: 8 },
    { periodTime: '24:00' },
    { assumedDays: NaN },
    { complete: 'yes' },
  ])
    assert.throws(() => parseAlerts({ ...defaultAlerts(), ...patch }));
  const j = history();
  j.preferences.alerts.showDetails = true;
  j.preferences.alerts.cycles = [cycle()];
  j.preferences.alerts.dispositions = [{ key: `alert-checkin:${anchor}`, snooze: null }];
  const parsed = parseJournal(JSON.parse(JSON.stringify(j)));
  assert.deepEqual(parsed, j);
  const restored = resetRestoredAutomation(parsed);
  assert.equal(restored.preferences.alerts.showDetails, false);
  assert.deepEqual(restored.preferences.alerts.cycles, j.preferences.alerts.cycles);
  assert.deepEqual(restored.preferences.alerts.dispositions, j.preferences.alerts.dispositions);
  assert.throws(
    () => saveAlertSettings(j, { ...j.preferences.alerts, cycles: [cycle(), cycle()] }),
    /unique/,
  );
});

test('native service preserves existing opt-ins, independently enables new types, cancels corrections and clears restores', async () => {
  const storage = new Map<string, string>(),
    pending = new Map<string, Reminder>();
  let allow = true,
    fail = false;
  const backend: ReminderBackend = {
    available: true,
    permission: async () => (allow ? 'granted' : 'denied'),
    list: async () => [...pending.keys()],
    schedule: async (r) => {
      if (fail) throw Error('OS failure');
      pending.set(r.id, r);
    },
    cancel: async (id) => {
      pending.delete(id);
    },
    dismissObsolete: async () => {},
    clear: async () => {
      pending.clear();
    },
  };
  const service = new ReminderService(
    {
      getItem: async (k) => storage.get(k) ?? null,
      setItem: async (k, v) => {
        storage.set(k, v);
      },
      removeItem: async (k) => {
        storage.delete(k);
      },
    },
    backend,
    now,
  );
  const j = history();
  j.preferences.alerts.cycles = [cycle()];
  await service.setEnabled('vault', j, ALERT_IDS.fertility, true);
  const first = [...pending.keys()];
  const state = await service.setEnabled('vault', j, 'cycle-test', true);
  assert.deepEqual(state.enabled, [ALERT_IDS.fertility, 'cycle-test']);
  assert.equal(state.scheduled.length, 2);
  assert.ok(first.every((id) => pending.has(id)));
  await service.setEnabled('vault', j, ALERT_IDS.fertility, false);
  assert.ok(first.every((id) => !pending.has(id)));
  j.preferences.alerts.cycles = [];
  assert.deepEqual((await service.sync('vault', j)).enabled, []);
  assert.equal(pending.size, 0);
  allow = false;
  await assert.rejects(service.setEnabled('vault', j, ALERT_IDS.period, true), /not allowed/);
  assert.equal(pending.size, 0);
  allow = true;
  fail = true;
  await assert.rejects(service.setEnabled('vault', j, ALERT_IDS.period, true), /refreshed/);
  assert.equal(pending.size, 0);
  fail = false;
  await service.sync('vault', j);
  assert.ok(pending.size > 0);
  await service.clear();
  assert.equal(pending.size, 0);
  assert.deepEqual((await service.sync('vault', j)).enabled, []);
});
