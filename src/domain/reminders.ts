import { addDays, fromDay, toDay } from './dates.ts';
import { reminderOccurs } from './personalReminders.ts';
import type { Journal } from './journal.ts';
import { plannedDoses } from './medications.ts';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { alertOccurrences, localAlertTime, type AlertOccurrence } from './alerts.ts';

// Leave room for a refresh notice and a user-requested test on both platforms.
export const REMINDER_LIMIT = 60;
export const REMINDER_DAYS = 30;
export const REMINDER_PREFIX = 'cycle-reminder-';
export const TEST_REMINDER_ID = 'cycle-test-reminder';
export type ReminderKind = 'dose' | 'refresh' | 'test';
export type Reminder = {
  id: string;
  at: number;
  kind: ReminderKind;
  content?: { title: string; body: string };
};
export type ReminderPlan = { notifications: Reminder[]; count: number; refreshAt: number | null };

export function reminderContent(kind: ReminderKind) {
  return {
    title: kind === 'refresh' ? 'Open your journal' : 'A moment for you',
    body:
      kind === 'refresh'
        ? 'Unlock your journal to refresh your reminders.'
        : kind === 'test'
          ? 'Your test reminder is here.'
          : 'You have a reminder. Open your journal to review it.',
  };
}

// Discreet by default; detailed content requires explicit opt-in. Same-time items share one alert.
export function planReminders(journal: Journal, enabled: string[], now: Date): ReminderPlan {
  const medications = journal.medications.filter((medication) => enabled.includes(medication.id));
  const today = toDay(now);
  const end = fromDay(addDays(today, REMINDER_DAYS));
  end.setHours(0, 0, 0, 0);
  const times = new Set<number>();
  const alertItems = alertOccurrences(journal, today).filter((item) => enabled.includes(item.id));
  const atTime = new Map<number, AlertOccurrence[]>();
  const sharedTimes = new Set<number>();
  // Generate one extra unique timestamp to know exactly where coverage stops.
  for (let offset = 0; offset < REMINDER_DAYS && times.size <= REMINDER_LIMIT; offset++) {
    const date = addDays(today, offset);
    const recorded = journal.entries[date]?.doseRecords ?? [];
    const dailyTimes = new Set<number>();
    for (const dose of plannedDoses(medications, date)) {
      if (!dose.scheduledTime) continue; // No invented schedule for as-needed medication.
      if (
        recorded.some(
          (record) =>
            record.medicationId === dose.medicationId &&
            record.scheduledTime === dose.scheduledTime,
        )
      )
        continue;
      const [hour, minute] = dose.scheduledTime.split(':').map(Number);
      const local = fromDay(date);
      // Local calendar times, not 24-hour increments. Spring gaps roll forward; fall overlaps fire once.
      local.setHours(hour!, minute!, 0, 0);
      if (local.getTime() > now.getTime()) dailyTimes.add(local.getTime());
    }
    for (const plan of journal.personalReminders) {
      if (
        !enabled.includes(plan.id) ||
        !reminderOccurs(plan, date) ||
        (plan.kind === 'journal' && journal.entries[date])
      )
        continue;
      const [hour, minute] = plan.time.split(':').map(Number);
      const local = fromDay(date);
      local.setHours(hour!, minute!, 0, 0);
      if (local.getTime() > now.getTime()) dailyTimes.add(local.getTime());
    }
    for (const time of dailyTimes) sharedTimes.add(time);
    for (const item of alertItems) {
      if (item.date !== date) continue;
      const time = localAlertTime(item.date, item.time);
      if (time <= now.getTime()) continue;
      dailyTimes.add(time);
      atTime.set(time, [...(atTime.get(time) ?? []), item]);
    }
    for (const time of [...dailyTimes].sort((a, b) => a - b)) {
      times.add(time);
      if (times.size > REMINDER_LIMIT) break;
    }
  }
  const sorted = [...times].sort((a, b) => a - b);
  const notifications: Reminder[] = sorted.slice(0, REMINDER_LIMIT).map((at) => {
    const items = atTime.get(at) ?? [];
    const item = items[0];
    const content =
      journal.preferences.alerts.showDetails && items.length === 1 && !sharedTimes.has(at)
        ? { title: item!.title, body: item!.body }
        : undefined;
    // Changed source/wording replaces the queued notification even at the same time.
    // Avoid plaintext anchors/titles in identifiers. These unkeyed hashes are
    // scheduling metadata, not encryption or a confidentiality boundary.
    const suffix = items.length
      ? `-${bytesToHex(sha256(utf8ToBytes(JSON.stringify([items.map((i) => i.key).sort(), content])))).slice(0, 24)}`
      : '';
    return {
      id: `${REMINDER_PREFIX}${at}${suffix}`,
      at,
      kind: 'dose',
      ...(content ? { content } : {}),
    };
  });
  // Paused / PRN-only plans need no refresh alert. A later scheduled start does.
  const hasScheduledPlan = medications.some((medication) =>
    medication.plans.some(
      (plan, index) =>
        plan.times.length > 0 && (medication.plans[index + 1]?.startsOn ?? '9999') > today,
    ),
  );
  const hasPersonalPlan = journal.personalReminders.some(
    (plan) =>
      enabled.includes(plan.id) &&
      !plan.paused &&
      (!plan.endsOn || plan.endsOn >= today) &&
      (plan.everyDays !== null || plan.startsOn >= today),
  );
  const refreshAt =
    sorted.length > REMINDER_LIMIT ||
    hasScheduledPlan ||
    hasPersonalPlan ||
    alertItems.some((item) => localAlertTime(item.date, item.time) >= end.getTime())
      ? Math.max(now.getTime() + 1000, (sorted[REMINDER_LIMIT] ?? end.getTime()) - 60000)
      : null;
  if (refreshAt !== null) {
    notifications.push({
      id: `${REMINDER_PREFIX}refresh-${refreshAt}`,
      at: refreshAt,
      kind: 'refresh',
    });
  }
  return { notifications, count: Math.min(sorted.length, REMINDER_LIMIT), refreshAt };
}
