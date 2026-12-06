import React, { useEffect, useState } from 'react';
import { BackHandler, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertCheckbox as Checkbox } from './AlertCheckbox';
import { randomUUID } from 'expo-crypto';
import { addDays, formatDay, toDay, validDay, type Day } from '../domain/dates';
import { starts, type Journal } from '../domain/journal';
import {
  ALERT_IDS,
  alertForecast,
  alertOccurrences,
  disposeAlert,
  localAlertTime,
  parseCycleReminder,
  parseCycleReminderDays,
  saveAlertSettings,
  type AlertKind,
  type AlertSettings,
  type CycleReminder,
  type AlertOccurrence,
} from '../domain/alerts';
import { planOn } from '../domain/medications';
import { Button } from './components';
import { MedicationField } from './MedicationForm';
import { ReminderSettings, type ReminderControls } from './ReminderSettings';
import { PersonalReminders } from './PersonalReminders';
import { ScreenHeading } from './ScreenHeading';
import { useTheme } from './theme';

type Mode = 'history' | AlertKind | 'privacy';
const names: Record<AlertKind, string> = {
  period: 'Period heads-up',
  checkin: 'Period logging check-in',
  fertility: 'Estimated fertile window',
};
const contexts = [
  ['unknown', 'Not sure / prefer not to say'],
  ['comparable', 'Same pattern; none of the situations below'],
  ['hormonal', 'Hormonal treatment or a recent change'],
  ['pregnancy', 'Pregnancy, recent birth, or breastfeeding'],
  ['changing', 'Changing cycles, including perimenopause'],
] as const;

function SettingsForm({
  settings,
  mode,
  journal,
  save,
  cancel,
  active,
}: {
  settings: AlertSettings;
  mode: Mode;
  journal: Journal;
  save: (value: AlertSettings) => void;
  cancel: () => void;
  active: boolean;
}) {
  const { common } = useTheme();
  const [draft, setDraft] = useState(settings);
  const [values, setValues] = useState({
    assumedDays: settings.assumedDays === null ? '' : String(settings.assumedDays),
    leadDays: String(settings.leadDays),
    checkDays: String(settings.checkDays),
    fertilityLeadDays: String(settings.fertilityLeadDays),
    periodTime: settings.periodTime,
    checkinTime: settings.checkinTime,
    fertilityTime: settings.fertilityTime,
  });
  const [error, setError] = useState('');
  const field = (key: keyof typeof values, label: string, hint?: string) => (
    <MedicationField
      label={label}
      value={values[key]}
      change={(value) => setValues({ ...values, [key]: value })}
      hint={hint}
      maxLength={key.includes('Time') ? 5 : 3}
    />
  );
  return (
    <View style={{ gap: 16 }}>
      <ScreenHeading autoFocus={active} style={common.heading}>
        {mode === 'history'
          ? 'History for estimates'
          : mode === 'privacy'
            ? 'Notification privacy'
            : names[mode]}
      </ScreenHeading>
      {mode === 'history' ? (
        <>
          <Text style={common.body}>
            Estimates are optional and experimental. Predictions are not medical advice or
            contraception. Actual starts and fertile days can fall outside the estimated dates.
          </Text>
          <Text style={common.label}>Does your recorded history match your current situation?</Text>
          {contexts.map(([context, label]) => (
            <Checkbox
              key={context}
              role="radio"
              label={label}
              checked={draft.context === context}
              change={() => setDraft({ ...draft, context, complete: false })}
            />
          ))}
          <Text style={common.small}>
            If more than one situation applies, choose either applicable situation that keeps
            estimates unavailable. Cycle-day and treatment reminders can still follow your own plan.
          </Text>
          <Text style={common.label}>Recorded starts</Text>
          <Text style={common.body}>
            {starts(journal, toDay(new Date())).slice(-7).join(' · ') || 'No start recorded yet.'}
          </Text>
          <Checkbox
            label="These starts are complete and belong to my current pattern"
            checked={draft.complete}
            change={(complete) => setDraft({ ...draft, complete })}
          />
          {field(
            'assumedDays',
            'Usual cycle length · optional',
            'Used only when there are no completed intervals. Enter 14–90 days, or leave blank. This is a starting assumption, not a learned prediction.',
          )}
          <Button
            secondary
            label="Use a 28-day starter assumption"
            onPress={() => setValues({ ...values, assumedDays: '28' })}
          />
          <Text style={common.small}>
            With one to five eligible intervals, period alerts use a limited-history median.
            Fertility alerts need six comparable intervals and never use the starter assumption.
            These choices stay saved until you change them; review them when your situation changes.
          </Text>
        </>
      ) : mode === 'period' ? (
        <>
          {field(
            'leadDays',
            'Days before the early estimate',
            'Choose 1–14 days. Past shortest cycles do not guarantee the earliest possible start.',
          )}
          {field('periodTime', 'Heads-up local time (HH:MM)')}
          <Checkbox
            label="Also remind me one day before"
            checked={draft.followup}
            change={(followup) => setDraft({ ...draft, followup })}
          />
        </>
      ) : mode === 'checkin' ? (
        <>
          {field(
            'checkDays',
            'Days after the expected start',
            'Choose 1–30 days. This asks about a missing log, not whether a period is medically late.',
          )}
          {field('checkinTime', 'Check-in local time (HH:MM)')}
        </>
      ) : mode === 'fertility' ? (
        <>
          <Text style={common.body}>
            Calendar estimate only. Ovulation is not confirmed, and actual fertile days can fall
            outside these dates. Do not use this alert to prevent pregnancy or make medication
            decisions.
          </Text>
          <Text style={common.small}>
            This method assumes ovulation cycle day equals the median cycle length minus 14, with a
            window covering that day and the five preceding days. It requires six reviewed intervals
            of 24–38 days, variation at most seven days, and the earlier-entry check. Those are
            product limits, not proof of personal accuracy.
          </Text>
          {field(
            'fertilityLeadDays',
            'Days before the estimated window',
            'Choose 0–7 days. Zero means the first estimated day.',
          )}
          {field('fertilityTime', 'Fertility alert local time (HH:MM)')}
        </>
      ) : (
        <>
          <Checkbox
            label="Show alert titles and period/fertility wording in notifications"
            checked={draft.showDetails}
            change={(showDetails) => setDraft({ ...draft, showDetails })}
          />
          <Text style={common.body}>
            Off keeps “A moment for you” and a generic reminder. On lets the phone notification
            system receive period/fertility wording and custom cycle-reminder titles. Your phone may
            display these while locked. Notes and medication details stay inside the journal. Alerts
            sharing a time use discreet text.
          </Text>
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={common.error}>
          {error}
        </Text>
      )}
      <Button
        label="Save alert settings"
        onPress={() => {
          try {
            for (const key of ['leadDays', 'checkDays', 'fertilityLeadDays'] as const)
              if (!/^\d+$/.test(values[key])) throw new Error('Enter whole numbers of days.');
            if (values.assumedDays && !/^\d+$/.test(values.assumedDays))
              throw new Error('Enter a whole cycle length or leave it blank.');
            save({
              ...draft,
              leadDays: Number(values.leadDays),
              checkDays: Number(values.checkDays),
              fertilityLeadDays: Number(values.fertilityLeadDays),
              assumedDays: values.assumedDays ? Number(values.assumedDays) : null,
              periodTime: values.periodTime,
              checkinTime: values.checkinTime,
              fertilityTime: values.fertilityTime,
            });
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not save settings.');
          }
        }}
      />
      <Button secondary label="Cancel changes" onPress={cancel} />
    </View>
  );
}

function CycleForm({
  value,
  journal,
  today,
  save,
  cancel,
  active,
}: {
  value: CycleReminder;
  journal: Journal;
  today: Day;
  save: (p: CycleReminder) => void;
  cancel: () => void;
  active: boolean;
}) {
  const { common } = useTheme();
  const [draft, setDraft] = useState(value);
  const recorded = starts(journal, today);
  const [days, setDays] = useState(value.days.join(', ')),
    [periodAnchor, setPeriodAnchor] = useState(
      value.basis === 'period' && !value.repeat ? (value.anchor ?? '') : (recorded.at(-1) ?? ''),
    ),
    [treatmentAnchor, setTreatmentAnchor] = useState(
      value.basis === 'treatment' ? (value.anchor ?? '') : '',
    ),
    [interval, setInterval] = useState(value.interval === null ? '' : String(value.interval));
  const [error, setError] = useState('');
  const anchor = draft.basis === 'period' ? periodAnchor : treatmentAnchor;
  useEffect(() => setError(''), [days, anchor, interval, draft]);
  const readPlan = (preview = false) => {
    const chosenDays = parseCycleReminderDays(days);
    if (draft.basis === 'treatment' && !validDay(anchor))
      throw new Error(
        'Enter the date your plan counts as day 1, in YYYY-MM-DD format (for example 2026-12-01).',
      );
    if (draft.basis === 'treatment' && draft.repeat) {
      if (!/^\d+$/.test(interval) || Number(interval) < 1 || Number(interval) > 366)
        throw new Error('Enter how many days your plan lasts before day 1 repeats (1–366).');
      if (Math.max(...chosenDays) > Number(interval))
        throw new Error(
          `Your repeat interval must include day ${Math.max(...chosenDays)}. Check the days and interval against your own plan.`,
        );
    }
    if (!draft.title.trim() && !preview) throw new Error('Enter a reminder title.');
    const p = parseCycleReminder({
      ...draft,
      title: preview ? draft.title.trim() || 'Reminder' : draft.title,
      days: chosenDays,
      anchor: draft.basis === 'period' && draft.repeat ? null : anchor || null,
      interval: draft.basis === 'treatment' && draft.repeat ? Number(interval) : null,
    });
    if (p.basis === 'period' && !p.repeat && p.anchor && !recorded.includes(p.anchor))
      throw new Error(
        'Enter an actual recorded period start, or leave it blank to wait for the next one.',
      );
    return p;
  };
  let preview: CycleReminder | null = null;
  try {
    preview = readPlan(true);
  } catch {
    /* Incomplete drafts are validated on Save. */
  }
  const futureStart = Object.entries(journal.entries).some(
    ([date, e]) => date > today && e.periodStart,
  );
  const upcoming = preview
    ? alertOccurrences(
        {
          ...journal,
          preferences: {
            ...journal.preferences,
            alerts: {
              ...journal.preferences.alerts,
              context: 'unknown',
              cycles: [{ ...preview, paused: false }],
            },
          },
        },
        today,
      )
        .filter((o) => localAlertTime(o.date, o.time) > Date.now())
        .slice(0, 4)
    : [];
  const readableDate = (date: Day) =>
    formatDay(date, { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <View style={{ gap: 16 }}>
      <ScreenHeading autoFocus={active} style={common.heading}>
        Cycle-day reminder
      </ScreenHeading>
      <MedicationField
        label="Reminder title"
        value={draft.title}
        change={(title) => setDraft({ ...draft, title })}
      />
      <MedicationField
        label="Private reminder notes"
        value={draft.notes}
        change={(notes) => setDraft({ ...draft, notes })}
        multiline
        maxLength={4000}
      />
      <Checkbox
        label="Follow recorded period starts"
        role="radio"
        checked={draft.basis === 'period'}
        change={() => setDraft({ ...draft, basis: 'period' })}
      />
      <Checkbox
        label="Choose day 1 from my treatment plan"
        role="radio"
        checked={draft.basis === 'treatment'}
        change={() => setDraft({ ...draft, basis: 'treatment' })}
      />
      <Text style={common.small}>
        {draft.basis === 'period'
          ? recorded.length
            ? `Day 1 is a recorded period start. One start is enough; no prediction history is needed. Latest start: ${readableDate(recorded.at(-1)!)}.`
            : 'No period start is recorded yet. You can save this reminder now; it will wait for a period start you log. One start is enough.'
          : 'Choose the date your own treatment plan counts as day 1. This can be different from your period start or the day you set this reminder.'}
      </Text>
      {draft.basis === 'treatment' && (
        <MedicationField
          label="Day 1 date (YYYY-MM-DD)"
          value={treatmentAnchor}
          change={setTreatmentAnchor}
          maxLength={10}
          hint="Example: if day 1 is December 1, enter 2026-12-01. Day 14 is December 14; day 29 is December 29."
        />
      )}
      <MedicationField
        label="Remind me on days"
        value={days}
        change={setDays}
        maxLength={158}
        hint="Enter one or more days, separated by commas: 14, 29. Day 1 is the start date, so day 29 is 28 days later."
      />
      <MedicationField
        label="Reminder local time (HH:MM)"
        value={draft.time}
        change={(time) => setDraft({ ...draft, time })}
        maxLength={5}
      />
      <Checkbox
        label={
          draft.basis === 'period' ? 'Repeat each recorded cycle' : 'Repeat this treatment schedule'
        }
        checked={draft.repeat}
        change={(repeat) => setDraft({ ...draft, repeat })}
      />
      {draft.basis === 'period' && !draft.repeat && (
        <MedicationField
          label="Recorded cycle start · blank to wait for the next start"
          value={periodAnchor}
          change={setPeriodAnchor}
          maxLength={10}
        />
      )}
      {draft.basis === 'treatment' && draft.repeat && (
        <MedicationField
          label="Repeat every how many days?"
          value={interval}
          change={setInterval}
          maxLength={3}
          hint="Use the interval in your own plan. It must include all reminder days; day 29 needs an interval of at least 29 days."
        />
      )}
      <View accessibilityLiveRegion="polite" style={{ gap: 6 }}>
        <Text style={common.label}>Upcoming dates for this schedule</Text>
        {upcoming.map((o) => (
          <Text key={o.key} style={common.body}>
            Day {o.key.split(':')[1]} · {readableDate(o.date)} at {o.time}
          </Text>
        ))}
        {!upcoming.length && (
          <Text style={common.small}>
            {draft.basis === 'period' && futureStart
              ? 'Review the period start recorded in the future before reminders can be scheduled.'
              : draft.basis === 'period' && !recorded.length
                ? 'Waiting for a recorded period start. No date is guessed.'
                : preview
                  ? 'No upcoming date in this cycle. Past times are not sent as catch-up alerts.'
                  : 'Complete the day 1 date, reminder days, time and repeat interval to see dates here.'}
          </Text>
        )}
        <Text style={common.small}>
          {draft.basis === 'period' && draft.repeat
            ? 'Repeats after each new period start you log. '
            : ''}
          Save, then enable this reminder on the Alerts screen. Dates shown here do not mean phone
          delivery is on.
        </Text>
      </View>
      <Text style={common.body}>
        Use the dates and instructions from your own plan. Medication changes are never calculated
        from a predicted period. Marking this reminder done does not record a dose.
      </Text>
      {!!error && (
        <Text accessibilityRole="alert" style={common.error}>
          {error}
        </Text>
      )}
      <Button
        label="Save cycle-day reminder"
        onPress={() => {
          try {
            save(readPlan());
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not save reminder.');
          }
        }}
      />
      <Button secondary label="Cancel changes" onPress={cancel} />
    </View>
  );
}

function SnoozeForm({
  occurrence,
  save,
  cancel,
  active,
}: {
  occurrence: AlertOccurrence;
  save: (date: Day, time: string) => void;
  cancel: () => void;
  active: boolean;
}) {
  const { common } = useTheme();
  const [date, setDate] = useState(addDays(toDay(new Date()), 1)),
    [time, setTime] = useState(occurrence.time),
    [error, setError] = useState('');
  return (
    <View style={{ gap: 16 }}>
      <ScreenHeading autoFocus={active} style={common.heading}>
        Remind me later
      </ScreenHeading>
      <Text style={common.body}>
        {occurrence.title}. Choose a future time through {occurrence.expires}. A new recorded cycle
        cancels this old occurrence.
      </Text>
      <MedicationField
        label="Snooze date (YYYY-MM-DD)"
        value={date}
        change={setDate}
        maxLength={10}
      />
      <MedicationField
        label="Snooze local time (HH:MM)"
        value={time}
        change={setTime}
        maxLength={5}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={common.error}>
          {error}
        </Text>
      )}
      <Button
        label="Save snooze"
        onPress={() => {
          try {
            save(date, time);
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not snooze.');
          }
        }}
      />
      <Button secondary label="Cancel changes" onPress={cancel} />
    </View>
  );
}

export function AlertsScreen({
  journal,
  today,
  reminders,
  update,
  close,
  openPeriod,
  openMedications,
  saveStatus,
  hidden,
}: {
  journal: Journal;
  today: Day;
  reminders: ReminderControls;
  update: (f: (j: Journal) => Journal) => void;
  close: () => void;
  openPeriod: () => void;
  openMedications: () => void;
  saveStatus: React.ReactNode;
  hidden: boolean;
}) {
  const { common, colors } = useTheme();
  const [mode, setMode] = useState<Mode | null>(null),
    [cycle, setCycle] = useState<CycleReminder | null>(null),
    [snooze, setSnooze] = useState<AlertOccurrence | null>(null);
  const [discard, setDiscard] = useState(false),
    [remove, setRemove] = useState<string | null>(null),
    [expanded, setExpanded] = useState<string[]>([]),
    [error, setError] = useState('');
  const form = !!mode || !!cycle || !!snooze;
  const cancel = () => {
    setMode(null);
    setCycle(null);
    setSnooze(null);
    setDiscard(false);
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (form) setDiscard(true);
      else close();
      return true;
    });
    return () => sub.remove();
  }, [form, close]);
  useEffect(() => {
    if (!form || Platform.OS !== 'web') return;
    const before = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', before);
    return () => window.removeEventListener('beforeunload', before);
  }, [form]);
  const settings = journal.preferences.alerts;
  const forecast = alertForecast(journal, today);
  const occurrences = alertOccurrences(journal, today);
  const now = Date.now();
  const available = reminders.available && !reminders.demo;
  const enabled = (id: string) => reminders.state.enabled.includes(id);
  const toggle = (id: string, value: boolean) => {
    setError('');
    void reminders
      .setEnabled(id, value)
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not change this alert.'));
  };
  const status = (id: string, fallback: string) => {
    if (!available)
      return reminders.demo
        ? 'Sample mode · delivery is off.'
        : 'Phone delivery is available in the installed app.';
    if (!enabled(id)) return 'Off on this phone.';
    if (reminders.error) return 'On · scheduling could not be verified. Retry below.';
    if (reminders.state.permission !== 'granted')
      return 'On · notification permission is blocked or needed.';
    const next = occurrences.find((o) => o.id === id && localAlertTime(o.date, o.time) > now);
    if (!next) return `On · ${fallback}`;
    const queued = reminders.state.scheduled.includes(localAlertTime(next.date, next.time));
    return `${queued ? 'On · scheduled' : 'On · not queued yet; refresh reminders'}: ${next.date} at ${next.time}.`;
  };
  const run = (action: () => void) => {
    try {
      action();
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not change this reminder.');
    }
  };
  const changeSettings = (value: AlertSettings) => {
    update((j) =>
      saveAlertSettings(j, {
        ...value,
        cycles: j.preferences.alerts.cycles,
        dispositions: j.preferences.alerts.dispositions,
      }),
    );
    cancel();
  };
  const basis =
    forecast.forecast?.basis === 'history'
      ? 'Six-interval history'
      : forecast.forecast?.basis === 'limited'
        ? 'Limited history'
        : 'User-selected cycle-length assumption';
  return (
    <View style={{ gap: 18, width: '100%', maxWidth: 850, alignSelf: 'center' }}>
      <Button secondary label="Back to Your data" onPress={close} />
      {saveStatus}
      <ScreenHeading autoFocus={!form} style={common.heading}>
        Alerts
      </ScreenHeading>
      <Text style={common.body}>
        Choose what you want to hear about. Alerts are scheduled on this phone when your journal is
        unlocked and saved.
      </Text>
      <ReminderSettings reminders={reminders} />
      {!!error && (
        <Text accessibilityRole="alert" style={common.error}>
          {error}
        </Text>
      )}
      <View style={[common.card, { gap: 10 }]}>
        <Text accessibilityRole="header" style={common.label}>
          History for estimates
        </Text>
        <Text style={common.body}>
          {forecast.forecast
            ? `${basis} · last start ${forecast.forecast.anchor} · rough next start ${forecast.forecast.expected}.`
            : forecast.reason}
        </Text>
        <Text style={common.small}>
          Predictions are experimental, not medical advice. They do not confirm ovulation and must
          not be used to prevent pregnancy. Update your history settings when your situation
          changes.
        </Text>
        <Button
          secondary
          label="Review history and estimate settings"
          onPress={() => setMode('history')}
        />
        <Button secondary label="Log a period" onPress={openPeriod} />
      </View>
      {(Object.keys(ALERT_IDS) as AlertKind[]).map((kind) => {
        const id = ALERT_IDS[kind];
        const noForecast =
          forecast.reason ||
          (kind === 'fertility' && !forecast.forecast?.fertile
            ? 'Waiting for six eligible intervals: 24–38 days with at most seven days of variation.'
            : 'No future alert for this recorded cycle. It may have passed or been dismissed.');
        return (
          <View key={kind} style={[common.card, { gap: 10 }]}>
            <Checkbox
              label={names[kind]}
              checked={enabled(id)}
              disabled={!available || reminders.busy}
              change={(value) => toggle(id, value)}
            />
            <Text accessibilityLiveRegion="polite" style={common.small}>
              {status(id, noForecast)}
            </Text>
            {(enabled(id) || expanded.includes(id)) && (
              <>
                <Text style={common.body}>
                  {kind === 'period'
                    ? `${settings.leadDays} days before the early estimate · ${settings.periodTime}${settings.followup ? ' · one-day follow-up' : ''}`
                    : kind === 'checkin'
                      ? `${settings.checkDays} days after the expected start · ${settings.checkinTime}. A check-in about records, not a diagnosis of a late period.`
                      : `${settings.fertilityLeadDays} day(s) before the estimated window · ${settings.fertilityTime}. Calendar estimate only.`}
                </Text>
                {kind === 'fertility' && forecast.forecast?.fertile && (
                  <Text style={common.body}>
                    Approximate window: {forecast.forecast.fertile.from}–
                    {forecast.forecast.fertile.through}. Actual fertile days can fall outside it.
                    Ovulation is not confirmed; do not use to prevent pregnancy.
                  </Text>
                )}
              </>
            )}
            <Button
              secondary
              label={`Configure ${names[kind].toLowerCase()}`}
              onPress={() => {
                setExpanded([...new Set([...expanded, id])]);
                setMode(kind);
              }}
            />
          </View>
        );
      })}
      <View style={[common.card, { gap: 12 }]}>
        <Text accessibilityRole="header" style={common.heading}>
          Custom cycle-day reminders
        </Text>
        <Text style={common.small}>
          Titles and notes follow your own plan. Day 1 uses an actual recorded start or a treatment
          date you choose.
        </Text>
        <Button
          secondary
          label="Add cycle-day reminder"
          onPress={() =>
            setCycle({
              id: `cycle-${randomUUID()}`,
              title: '',
              notes: '',
              days: [14],
              time: '09:00',
              basis: 'period',
              anchor: starts(journal, today).at(-1) ?? null,
              createdOn: today,
              repeat: true,
              interval: null,
              paused: false,
            })
          }
        />
        {settings.cycles.map((plan) => (
          <View
            key={plan.id}
            style={{ borderTopWidth: 1, borderColor: colors.line, paddingTop: 8, gap: 8 }}
          >
            <Checkbox
              label={plan.title}
              checked={enabled(plan.id)}
              disabled={!available || reminders.busy}
              change={(value) => toggle(plan.id, value)}
            />
            <Text style={common.small}>
              {plan.basis === 'period' ? 'Recorded cycle' : 'Treatment schedule'} ·{' '}
              {plan.days.length === 1 ? 'day' : 'days'} {plan.days.join(', ')} · {plan.time} ·{' '}
              {plan.repeat ? 'Repeating' : 'This cycle only'}
              {plan.paused ? ' · Paused' : ''}
            </Text>
            <Text style={common.small}>
              {status(
                plan.id,
                plan.paused
                  ? 'Paused.'
                  : 'Waiting for a usable start, or this occurrence has passed or been completed.',
              )}
            </Text>
            {!!plan.notes && <Text style={common.body}>{plan.notes}</Text>}
            <Button
              secondary
              label={`Edit cycle reminder: ${plan.title}`}
              onPress={() => setCycle(plan)}
            />
            <Button
              secondary
              label={`${plan.paused ? 'Resume' : 'Pause'} cycle reminder: ${plan.title}`}
              onPress={() =>
                run(() =>
                  update((j) =>
                    saveAlertSettings(j, {
                      ...j.preferences.alerts,
                      cycles: j.preferences.alerts.cycles.map((p) =>
                        p.id === plan.id ? { ...p, paused: !p.paused } : p,
                      ),
                    }),
                  ),
                )
              }
            />
            {remove === plan.id ? (
              <>
                <Text style={common.body}>Delete this reminder and cancel its future alerts?</Text>
                <Button secondary label="Keep cycle reminder" onPress={() => setRemove(null)} />
                <Button
                  danger
                  label="Delete cycle reminder"
                  onPress={() =>
                    run(() => {
                      update((j) =>
                        saveAlertSettings(j, {
                          ...j.preferences.alerts,
                          cycles: j.preferences.alerts.cycles.filter((p) => p.id !== plan.id),
                        }),
                      );
                      setRemove(null);
                    })
                  }
                />
              </>
            ) : (
              <Button
                secondary
                label={`Delete options: ${plan.title}`}
                onPress={() => setRemove(plan.id)}
              />
            )}
          </View>
        ))}
      </View>
      <View style={[common.card, { gap: 12 }]}>
        <Text accessibilityRole="header" style={common.heading}>
          Review current alerts
        </Text>
        <Text style={common.small}>
          Only enabled alerts appear here. Dismiss or snooze an occurrence without changing your
          health records. A passed time is not proof that your phone delivered it.
        </Text>
        {occurrences.filter((o) => enabled(o.id)).length === 0 && (
          <Text style={common.body}>No active occurrences for this cycle.</Text>
        )}
        {occurrences
          .filter((o) => enabled(o.id))
          .map((o) => (
            <View
              key={o.key}
              style={{ gap: 8, paddingTop: 10, borderTopWidth: 1, borderColor: colors.line }}
            >
              <Text style={common.label}>{o.title}</Text>
              <Text style={common.body}>
                {o.date} at {o.time}
                {localAlertTime(o.date, o.time) <= now ? ' · Time passed' : ''}
              </Text>
              <Text style={common.body}>{o.body}</Text>
              {o.kind === 'checkin' && (
                <Button secondary label="Log a period for this check-in" onPress={openPeriod} />
              )}
              <Button
                secondary
                label={`Remind me later: ${o.title}`}
                onPress={() => setSnooze(o)}
              />
              <Button
                secondary
                label={`${o.kind === 'cycle' ? 'Mark done' : 'Dismiss'}: ${o.title}`}
                onPress={() => run(() => update((j) => disposeAlert(j, o.key, null, new Date())))}
              />
            </View>
          ))}
      </View>
      <View style={[common.card, { gap: 10 }]}>
        <Text accessibilityRole="header" style={common.heading}>
          Medication alerts
        </Text>
        {!journal.medications.length && (
          <Text style={common.body}>Add a medication schedule to choose its alerts here.</Text>
        )}
        {journal.medications.map((medication) => (
          <Checkbox
            key={medication.id}
            label={`Medication: ${planOn(medication, today)?.name ?? medication.plans.at(-1)?.name ?? 'Saved medication'}`}
            checked={enabled(medication.id)}
            disabled={!available || reminders.busy}
            change={(value) => toggle(medication.id, value)}
          />
        ))}
        <Text style={common.small}>
          Alerts follow saved medication times. As-needed or paused schedules have no upcoming dose
          alert.
        </Text>
        <Button secondary label="Manage medication schedules" onPress={openMedications} />
      </View>
      <PersonalReminders journal={journal} today={today} update={update} reminders={reminders} />
      <Button secondary label="Notification privacy" onPress={() => setMode('privacy')} />
      <Button secondary label="Back to Your data" onPress={close} />
      {form && (
        <Modal
          visible={!hidden}
          animationType="none"
          presentationStyle="pageSheet"
          accessibilityLabel="Edit alert settings"
          onRequestClose={() => setDiscard(true)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: 20,
                gap: 18,
                maxWidth: 800,
                width: '100%',
                alignSelf: 'center',
                paddingBottom: 40,
              }}
            >
              {discard && (
                <View style={{ gap: 16 }}>
                  <ScreenHeading style={common.heading}>Discard unsaved changes?</ScreenHeading>
                  <Button label="Keep editing" onPress={() => setDiscard(false)} />
                  <Button secondary label="Discard changes" onPress={cancel} />
                </View>
              )}
              <View
                style={{ gap: 16, display: discard ? 'none' : 'flex' }}
                accessibilityElementsHidden={discard}
                importantForAccessibility={discard ? 'no-hide-descendants' : 'auto'}
              >
                <Text style={common.small}>Changes stay in this form until you save.</Text>
                {mode && (
                  <SettingsForm
                    key={mode}
                    active={!discard}
                    settings={settings}
                    mode={mode}
                    journal={journal}
                    save={changeSettings}
                    cancel={() => setDiscard(true)}
                  />
                )}
                {cycle && (
                  <CycleForm
                    active={!discard}
                    value={cycle}
                    journal={journal}
                    today={today}
                    save={(p) => {
                      update((j) =>
                        saveAlertSettings(j, {
                          ...j.preferences.alerts,
                          cycles: [
                            ...j.preferences.alerts.cycles.filter((old) => old.id !== p.id),
                            p,
                          ],
                        }),
                      );
                      cancel();
                    }}
                    cancel={() => setDiscard(true)}
                  />
                )}
                {snooze && (
                  <SnoozeForm
                    active={!discard}
                    occurrence={snooze}
                    save={(date, time) => {
                      update((j) => disposeAlert(j, snooze.key, { date, time }, new Date()));
                      cancel();
                    }}
                    cancel={() => setDiscard(true)}
                  />
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </View>
  );
}
