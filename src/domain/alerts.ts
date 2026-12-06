import { addDays, daysBetween, fromDay, toDay, validDay, type Day } from './dates.ts';
import { starts, type Journal } from './journal.ts';
import { periodEstimate, type EstimateContext } from './periodEstimate.ts';

export const ALERT_IDS = {
  period: 'alert-period',
  checkin: 'alert-checkin',
  fertility: 'alert-fertility',
} as const;
export type AlertKind = keyof typeof ALERT_IDS;
export type CycleReminder = {
  id: string;
  title: string;
  notes: string;
  days: number[];
  time: string;
  basis: 'period' | 'treatment';
  anchor: Day | null;
  createdOn: Day;
  repeat: boolean;
  interval: number | null;
  paused: boolean;
};
export type AlertDisposition = { key: string; snooze: { date: Day; time: string } | null };
export type AlertSettings = {
  context: EstimateContext;
  complete: boolean;
  assumedDays: number | null;
  leadDays: number;
  followup: boolean;
  checkDays: number;
  fertilityLeadDays: number;
  periodTime: string;
  checkinTime: string;
  fertilityTime: string;
  showDetails: boolean;
  cycles: CycleReminder[];
  dispositions: AlertDisposition[];
};
export const defaultAlerts = (): AlertSettings => ({
  context: 'unknown',
  complete: false,
  assumedDays: null,
  leadDays: 3,
  followup: false,
  checkDays: 5,
  fertilityLeadDays: 1,
  periodTime: '09:00',
  checkinTime: '09:00',
  fertilityTime: '09:00',
  showDetails: false,
  cycles: [],
  dispositions: [],
});
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const integer = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
export const validAlertTime = (v: unknown): v is string =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export function parseCycleReminderDays(value: string): number[] {
  if (!/^\d+(\s*,\s*\d+)*$/.test(value.trim()))
    throw new Error('Enter cycle days separated by commas, for example 14, 29.');
  const days = [...new Set(value.trim().split(',').map(Number))].sort((a, b) => a - b);
  if (days.length > 32 || days.some((day) => !integer(day, 1, 366)))
    throw new Error('Choose up to 32 cycle days, each from 1 to 366.');
  return days;
}
export function parseCycleReminder(v: unknown): CycleReminder {
  if (
    !object(v) ||
    typeof v.id !== 'string' ||
    !/^cycle-[A-Za-z0-9_-]{1,60}$/.test(v.id) ||
    typeof v.title !== 'string' ||
    !v.title.trim() ||
    v.title.length > 100 ||
    /[\u0000-\u001f]/.test(v.title) ||
    typeof v.notes !== 'string' ||
    v.notes.length > 4000 ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v.notes) ||
    !Array.isArray(v.days) ||
    !v.days.length ||
    v.days.length > 32 ||
    !v.days.every((day) => integer(day, 1, 366)) ||
    new Set(v.days).size !== v.days.length ||
    !validAlertTime(v.time) ||
    !['period', 'treatment'].includes(v.basis as string) ||
    !(v.anchor === null || validDay(v.anchor)) ||
    !validDay(v.createdOn) ||
    typeof v.repeat !== 'boolean' ||
    !(v.interval === null || integer(v.interval, 1, 366)) ||
    typeof v.paused !== 'boolean' ||
    (v.basis === 'treatment' &&
      (!validDay(v.anchor) ||
        (v.repeat &&
          (!integer(v.interval, 1, 366) || v.days.some((day) => day > (v.interval as number)))))) ||
    (v.basis === 'period' && v.interval !== null)
  )
    throw new Error(
      'Check the reminder title, notes, days (1–366), time and day 1 date. A repeating treatment interval must include every chosen day.',
    );
  return {
    id: v.id,
    title: v.title.trim(),
    notes: v.notes,
    days: [...v.days].sort((a, b) => a - b),
    time: v.time,
    basis: v.basis as CycleReminder['basis'],
    anchor: v.anchor as Day | null,
    createdOn: v.createdOn,
    repeat: v.repeat,
    interval: v.interval as number | null,
    paused: v.paused,
  };
}
export function parseAlerts(v: unknown, legacySingleDay = false): AlertSettings {
  if (
    !object(v) ||
    !['unknown', 'comparable', 'hormonal', 'pregnancy', 'changing'].includes(v.context as string) ||
    typeof v.complete !== 'boolean' ||
    !(v.assumedDays === null || integer(v.assumedDays, 14, 90)) ||
    !integer(v.leadDays, 1, 14) ||
    typeof v.followup !== 'boolean' ||
    !integer(v.checkDays, 1, 30) ||
    !integer(v.fertilityLeadDays, 0, 7) ||
    !validAlertTime(v.periodTime) ||
    !validAlertTime(v.checkinTime) ||
    !validAlertTime(v.fertilityTime) ||
    typeof v.showDetails !== 'boolean' ||
    !Array.isArray(v.cycles) ||
    v.cycles.length > 100 ||
    !Array.isArray(v.dispositions) ||
    v.dispositions.length > 4000
  )
    throw new Error(
      'Check the alert times, advance notice (1–14 days), check-in delay (1–30 days) and history settings.',
    );
  const cycles = v.cycles.map((p) =>
    parseCycleReminder(legacySingleDay && object(p) ? { ...p, days: [p.day] } : p),
  );
  if (new Set(cycles.map((p) => p.id)).size !== cycles.length)
    throw new Error('Reminder identities must be unique.');
  const dispositions = v.dispositions.map((d): AlertDisposition => {
    if (
      !object(d) ||
      typeof d.key !== 'string' ||
      !(
        legacySingleDay
          ? /^(alert-(period|followup|checkin|fertility)|cycle-[A-Za-z0-9_-]{1,60}):\d{4}-\d{2}-\d{2}$/
          : /^(alert-(period|followup|checkin|fertility)|cycle-[A-Za-z0-9_-]{1,60}:[1-9]\d{0,2}):\d{4}-\d{2}-\d{2}$/
      ).test(d.key) ||
      !validDay(d.key.slice(-10)) ||
      !(
        d.snooze === null ||
        (object(d.snooze) && validDay(d.snooze.date) && validAlertTime(d.snooze.time))
      )
    )
      throw new Error('Invalid alert completion or snooze.');
    let key = d.key;
    if (key.startsWith('cycle-')) {
      if (legacySingleDay) {
        const plan = cycles.find((p) => p.id === key.slice(0, -11));
        // An orphan disposition has no schedule to suppress; do not invent a day.
        if (plan) key = `${plan.id}:${plan.days[0]}:${key.slice(-10)}`;
      } else if (!integer(Number(key.split(':')[1]), 1, 366)) {
        throw new Error('Invalid alert completion day.');
      }
    }
    return {
      key,
      snooze:
        d.snooze === null
          ? null
          : { date: (d.snooze as { date: Day }).date, time: (d.snooze as { time: string }).time },
    };
  });
  if (new Set(dispositions.map((d) => d.key)).size !== dispositions.length)
    throw new Error('Duplicate alert dispositions.');
  return {
    context: v.context as EstimateContext,
    complete: v.complete,
    assumedDays: v.assumedDays as number | null,
    leadDays: v.leadDays,
    followup: v.followup,
    checkDays: v.checkDays,
    fertilityLeadDays: v.fertilityLeadDays,
    periodTime: v.periodTime,
    checkinTime: v.checkinTime,
    fertilityTime: v.fertilityTime,
    showDetails: v.showDetails,
    cycles,
    dispositions: legacySingleDay
      ? dispositions.filter((d) => !d.key.startsWith('cycle-') || d.key.split(':').length === 3)
      : dispositions,
  };
}
export type AlertForecast = {
  anchor: Day;
  expected: Day;
  early: Day;
  late: Day;
  days: number;
  basis: 'history' | 'limited' | 'assumption';
  intervals: number[];
  fertile: { from: Day; through: Day } | null;
};
export type ForecastResult = { forecast: AlertForecast | null; reason: string };
export function alertForecast(journal: Journal, today: Day): ForecastResult {
  const options = journal.preferences.alerts;
  const none = (reason: string): ForecastResult => ({ forecast: null, reason });
  if (!validDay(today)) return none('The current date is unavailable.');
  if (options.context !== 'comparable')
    return none('Choose a comparable current pattern to use calendar estimates.');
  if (!options.complete) return none('Review and confirm your recorded starts first.');
  if (Object.entries(journal.entries).some(([day, e]) => day > today && e.periodStart))
    return none('Review the period start recorded in the future.');
  const recorded = starts(journal, today),
    anchor = recorded.at(-1);
  if (!anchor) return none('Log a period start to anchor an estimate.');
  const history = recorded.filter((day) => daysBetween(day, anchor) <= 365).slice(-7);
  if (
    Object.entries(journal.entries).some(
      ([day, e]) =>
        day >= history[0]! &&
        day <= today &&
        (e.dailyDetails.cycleObservation !== null ||
          (day >= anchor && e.dailyDetails.pregnancyTest === 'positive')),
    )
  )
    return none(
      'Recorded cycle or pregnancy observations make this calendar estimate unavailable.',
    );
  // Evaluate at the actual anchor: advancing today's date cannot move an issued expectation.
  const reference = periodEstimate(journal, anchor, {
    enabled: true,
    context: options.context,
    complete: options.complete,
  });
  const lengths = reference.intervals.map((i) => i.days);
  if (
    lengths.some((n) => n < 14 || n > 90) ||
    (lengths.length && Math.max(...lengths) - Math.min(...lengths) > 14)
  )
    return none('These intervals are outside the supported length or variation limits.');
  if (lengths.length === 6 && reference.status !== 'ready')
    return none('The earlier-entry check does not support this estimate.');
  if (!lengths.length && options.assumedDays === null)
    return none('Enter your usual cycle length, or explicitly choose a starter assumption.');
  const sorted = [...lengths].sort((a, b) => a - b),
    middle = Math.floor(sorted.length / 2);
  const days = lengths.length
    ? Math.round(sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2)
    : options.assumedDays!;
  if (daysBetween(anchor, today) > Math.max(90, days + options.checkDays))
    return none(
      'This recorded cycle and its logging check-in have expired. No new cycle is assumed.',
    );
  const expected = addDays(anchor, days),
    early = addDays(anchor, lengths.length ? Math.min(...lengths) : days),
    late = addDays(anchor, lengths.length ? Math.max(...lengths) : days);
  if (![expected, early, late].every(validDay))
    return none('The estimated dates are outside the supported calendar.');
  const eligible =
    lengths.length === 6 &&
    lengths.every((n) => n >= 24 && n <= 38) &&
    Math.max(...lengths) - Math.min(...lengths) <= 7;
  const fertile = eligible
    ? { from: addDays(anchor, days - 20), through: addDays(anchor, days - 15) }
    : null;
  return {
    reason: '',
    forecast: {
      anchor,
      expected,
      early,
      late,
      days,
      basis: lengths.length === 6 ? 'history' : lengths.length ? 'limited' : 'assumption',
      intervals: lengths,
      fertile,
    },
  };
}
export type AlertOccurrence = {
  id: string;
  key: string;
  anchor: Day;
  date: Day;
  time: string;
  title: string;
  body: string;
  notes: string;
  kind: AlertKind | 'cycle';
  expires: Day;
};
const expiry = (anchor: Day, days: number): Day => {
  const date = addDays(anchor, days);
  return date > '2199-12-31' ? '2199-12-31' : date;
};
export const localAlertTime = (date: Day, time: string): number => {
  const value = fromDay(date),
    [hour, minute] = time.split(':').map(Number);
  value.setHours(hour!, minute!, 0, 0);
  return value.getTime();
};
export function alertOccurrences(journal: Journal, today: Day, horizon = 30): AlertOccurrence[] {
  const settings = journal.preferences.alerts,
    result: AlertOccurrence[] = [];
  const add = (item: AlertOccurrence) => {
    if (
      !validDay(item.date) ||
      !validDay(item.expires) ||
      item.expires < today ||
      item.date > item.expires
    )
      return;
    const disposition = settings.dispositions.find((d) => d.key === item.key);
    if (disposition?.snooze === null) return;
    if (disposition?.snooze) {
      if (disposition.snooze.date > item.expires) return;
      result.push({ ...item, date: disposition.snooze.date, time: disposition.snooze.time });
    } else result.push(item);
  };
  const forecast = alertForecast(journal, today).forecast;
  if (forecast) {
    const { anchor, early, expected, late, fertile } = forecast;
    const base = {
      anchor,
      notes: '',
      body: 'Your period may start in the next few days. This is an estimate.',
    };
    add({
      ...base,
      id: ALERT_IDS.period,
      key: `alert-period:${anchor}`,
      kind: 'period',
      date: addDays(early, -settings.leadDays),
      time: settings.periodTime,
      title: 'Period heads-up',
      expires: late,
    });
    if (settings.followup && settings.leadDays > 1)
      add({
        ...base,
        id: ALERT_IDS.period,
        key: `alert-followup:${anchor}`,
        kind: 'period',
        date: addDays(early, -1),
        time: settings.periodTime,
        title: 'Period heads-up',
        expires: late,
      });
    add({
      ...base,
      id: ALERT_IDS.checkin,
      key: `alert-checkin:${anchor}`,
      kind: 'checkin',
      date: addDays(expected, settings.checkDays),
      time: settings.checkinTime,
      title: 'Period logging check-in',
      body: 'No new period start is logged. Want to update your journal?',
      expires: expiry(anchor, Math.max(90, forecast.days + settings.checkDays)),
    });
    if (fertile && today <= fertile.through)
      add({
        ...base,
        id: ALERT_IDS.fertility,
        key: `alert-fertility:${anchor}`,
        kind: 'fertility',
        date: addDays(fertile.from, -settings.fertilityLeadDays),
        time: settings.fertilityTime,
        title: 'Estimated fertile window',
        body: 'Your estimated fertile window may be approaching. Calendar estimate; ovulation is not confirmed.',
        expires: fertile.through,
      });
  }
  const recorded = starts(journal, today);
  for (const plan of settings.cycles) {
    if (plan.paused) continue;
    if (
      plan.basis === 'period' &&
      Object.entries(journal.entries).some(([day, e]) => day > today && e.periodStart)
    )
      continue;
    let anchors: Day[] = [];
    if (plan.basis === 'period') {
      const anchor = plan.repeat
        ? recorded.at(-1)
        : (plan.anchor ?? recorded.find((day) => day >= plan.createdOn));
      if (anchor && recorded.includes(anchor) && recorded.at(-1) === anchor) anchors = [anchor];
    } else if (plan.anchor) {
      if (!plan.repeat) anchors = [plan.anchor];
      else {
        const interval = plan.interval!;
        const first = Math.max(0, Math.floor(daysBetween(plan.anchor, today) / interval));
        for (let i = first; i <= first + Math.ceil(horizon / interval) + 1; i++) {
          const anchor = addDays(plan.anchor, i * interval);
          if (validDay(anchor)) anchors.push(anchor);
        }
      }
    }
    for (const anchor of anchors) {
      const previousCount = result.length;
      for (const day of plan.days) {
        const date = addDays(anchor, day - 1);
        add({
          id: plan.id,
          key: `${plan.id}:${day}:${anchor}`,
          anchor,
          date,
          time: plan.time,
          title: plan.title,
          body: 'Open your journal to review your saved reminder.',
          notes: plan.notes,
          kind: 'cycle',
          expires:
            plan.basis === 'treatment' && plan.repeat
              ? expiry(anchor, plan.interval! - 1)
              : expiry(anchor, 365),
        });
      }
      // Keep the first future occurrence beyond the delivery horizon so the
      // scheduler can request renewal and the screen can distinguish it from queued.
      if (
        addDays(anchor, Math.min(...plan.days) - 1) > addDays(today, horizon) &&
        result.length > previousCount
      )
        break;
    }
  }
  return result.sort(
    (a, b) =>
      localAlertTime(a.date, a.time) - localAlertTime(b.date, b.time) || a.key.localeCompare(b.key),
  );
}
export function saveAlertSettings(journal: Journal, settings: AlertSettings): Journal {
  const ids = new Set<string>([...Object.values(ALERT_IDS), ...settings.cycles.map((p) => p.id)]);
  if ([...journal.medications, ...journal.personalReminders].some((p) => ids.has(p.id)))
    throw new Error('Choose a different reminder identity.');
  return { ...journal, preferences: { ...journal.preferences, alerts: parseAlerts(settings) } };
}
export function disposeAlert(
  journal: Journal,
  key: string,
  snooze: AlertDisposition['snooze'],
  now: Date,
): Journal {
  const today = toDay(now);
  const occurrence = alertOccurrences(journal, today).find((o) => o.key === key);
  if (!occurrence) throw new Error('This alert is no longer current.');
  if (
    snooze &&
    (!validDay(snooze.date) ||
      !validAlertTime(snooze.time) ||
      snooze.date > occurrence.expires ||
      localAlertTime(snooze.date, snooze.time) <= now.getTime())
  )
    throw new Error('Choose a future snooze time within this alert’s cycle.');
  const settings = journal.preferences.alerts;
  const lastStart = starts(journal, today).at(-1);
  const retained = settings.dispositions.filter((d) => {
    if (d.key === key) return false;
    const anchor = d.key.slice(-10),
      id = d.key.split(':')[0]!;
    if (id.startsWith('alert-')) return anchor === lastStart;
    const plan = settings.cycles.find((p) => p.id === id);
    if (!plan) return false;
    if (plan.basis === 'period') return anchor === lastStart;
    return expiry(anchor, plan.repeat ? plan.interval! - 1 : 365) >= today;
  });
  return saveAlertSettings(journal, { ...settings, dispositions: [...retained, { key, snooze }] });
}
