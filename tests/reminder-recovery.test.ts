import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyJournal } from '../src/domain/journal.ts';
import { disposeAlert, type CycleReminder } from '../src/domain/alerts.ts';
import { planReminders, TEST_REMINDER_ID, type Reminder } from '../src/domain/reminders.ts';
import { ReminderService, type ReminderBackend } from '../src/data/reminderService.ts';

process.env.TZ = 'America/New_York';
function journal(anchor: string, time: string) {
  const j = emptyJournal(anchor);
  const plan: CycleReminder = {
    id: 'cycle-recovery',
    title: 'Fictional plan',
    notes: 'Private notes',
    days: [1, 2, 3],
    time,
    basis: 'treatment',
    anchor,
    createdOn: anchor,
    repeat: false,
    interval: null,
    paused: false,
  };
  j.preferences.alerts.cycles = [plan];
  return j;
}

test('multiple selected days cross both DST transitions once at local wall time', () => {
  for (const [anchor, time, start, expected] of [
    [
      '2026-03-07',
      '02:30',
      '2026-03-07T00:00:00-05:00',
      ['2026-03-07T07:30:00Z', '2026-03-08T07:30:00Z', '2026-03-09T06:30:00Z'],
    ],
    [
      '2026-10-31',
      '01:30',
      '2026-10-31T00:00:00-04:00',
      ['2026-10-31T05:30:00Z', '2026-11-01T05:30:00Z', '2026-11-02T06:30:00Z'],
    ],
  ] as const) {
    const j = journal(anchor, time);
    const result = planReminders(j, ['cycle-recovery'], new Date(start));
    assert.deepEqual(
      result.notifications.map((r) => new Date(r.at).toISOString()),
      expected.map((d) => new Date(d).toISOString()),
    );
    assert.equal(new Set(result.notifications.map((r) => r.id)).size, 3);
    if (anchor === '2026-10-31') {
      // The first 01:30 has passed; the repeated hour must not duplicate it.
      const later = planReminders(j, ['cycle-recovery'], new Date('2026-11-01T06:00:00Z'));
      assert.deepEqual(
        later.notifications.map((r) => r.at),
        [Date.parse(expected[2])],
      );
    }
  }
});

test('clock rollback does not revive completed days or undo an individual snooze', () => {
  let j = journal('2026-12-08', '09:00');
  const before = new Date('2026-12-08T08:00:00-05:00');
  j = disposeAlert(j, 'cycle-recovery:1:2026-12-08', null, before);
  j = disposeAlert(j, 'cycle-recovery:2:2026-12-08', { date: '2026-12-11', time: '10:15' }, before);
  const expected = ['2026-12-10T14:00:00Z', '2026-12-11T15:15:00Z'].map(Date.parse);
  for (const now of [before, new Date('2026-12-07T23:00:00-05:00')]) {
    assert.deepEqual(
      planReminders(j, ['cycle-recovery'], now).notifications.map((r) => r.at),
      expected,
    );
  }
});

test('a restarted service repairs lost OS alarms and removes obsolete delivered custom alerts', async () => {
  const storage = new Map<string, string>();
  const pending = new Map<string, Reminder>();
  const alarms = new Set<string>();
  const presented = new Set<string>();
  const preferences = {
    getItem: async (k: string) => storage.get(k) ?? null,
    setItem: async (k: string, value: string) => {
      storage.set(k, value);
    },
    removeItem: async (k: string) => {
      storage.delete(k);
    },
  };
  const backend: ReminderBackend = {
    available: true,
    permission: async (request) => {
      assert.equal(request, false);
      return 'granted';
    },
    list: async () => [...pending.keys()],
    schedule: async (r) => {
      pending.set(r.id, r);
      alarms.add(r.id);
    },
    cancel: async (id) => {
      pending.delete(id);
      alarms.delete(id);
    },
    dismissObsolete: async (ids) => {
      for (const id of presented) if (!ids.includes(id)) presented.delete(id);
    },
    clear: async () => {
      pending.clear();
      alarms.clear();
      presented.clear();
    },
  };
  // Real opt-ins remain in device storage when the JavaScript service restarts.
  storage.set(
    'cycle-tracker.reminder-opt-ins.v1',
    JSON.stringify({ vault: 'fixture', enabled: ['cycle-recovery'] }),
  );
  const now = () => new Date('2026-12-08T08:00:00-05:00');
  const j = journal('2026-12-08', '09:00');
  await new ReminderService(preferences, backend, now).sync('fixture', j);
  const original = [...pending.keys()];
  assert.equal(original.length, 3);
  alarms.clear(); // Native metadata survives, OS alarm registrations do not.
  const restarted = new ReminderService(preferences, backend, now);
  await restarted.sync('fixture', j, true);
  assert.deepEqual([...alarms], original);
  assert.deepEqual([...pending.keys()], original);
  presented.add(original[0]!);
  presented.add(TEST_REMINDER_ID);
  const done = disposeAlert(j, 'cycle-recovery:1:2026-12-08', null, now());
  const state = await restarted.sync('fixture', done);
  assert.equal(state.count, 2);
  assert.ok(!alarms.has(original[0]!));
  assert.deepEqual([...presented], [TEST_REMINDER_ID]);
  assert.deepEqual(state.enabled, ['cycle-recovery']);
});
