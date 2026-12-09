import { ScreenHeading } from './ScreenHeading';
import React, { useEffect, useState } from 'react';
import { BackHandler, Modal, ScrollView, Pressable, Text, View } from 'react-native';
import { formatDay, monthKey, daysBetween, addDays, type Day } from '../domain/dates';
import { FLOW_LABELS, type Journal } from '../domain/journal';
import { ChevronDown } from 'lucide-react-native';
import { applyPeriodRange, PERIOD_FLOWS, type PeriodFlow } from '../domain/periodRange';
import { Button, Chip } from './components';
import { useTheme } from './theme';
import { CalendarWeeks } from './CalendarWeeks';

const label = (date: Day) => formatDay(date, { month: 'short', day: 'numeric', year: 'numeric' });
export function PeriodRangeEditor({
  journal,
  today,
  update,
  close,
  closeLabel,
  saveStatus,
  onViewChange,
}: {
  journal: Journal;
  today: Day;
  update: (f: (j: Journal) => Journal) => void;
  close: () => void;
  closeLabel: string;
  saveStatus: React.ReactNode;
  onViewChange: () => void;
}) {
  const { common, colors } = useTheme();
  const [start, setStart] = useState<Day>('');
  const [end, setEnd] = useState<Day | null>(null);
  const [dailyFlows, setDailyFlows] = useState<Partial<Record<Day, PeriodFlow>>>({});
  const [flowDay, setFlowDay] = useState<Day | null>(null);
  const [flowPage, setFlowPage] = useState(0);
  const [choosing, setChoosing] = useState<'start' | 'end' | null>('start');
  const [month, setMonth] = useState(
    monthKey(journal.selectedDate > today ? today : journal.selectedDate),
  );
  const [monthPicker, setMonthPicker] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);
  const count = start ? daysBetween(start, end ?? start) + 1 : 0;
  const days =
    count > 0 && count <= 366 ? Array.from({ length: count }, (_, i) => addDays(start, i)) : [];
  const lastPage = Math.max(0, Math.ceil(days.length / 20) - 1);
  const page = Math.min(flowPage, lastPage);
  const flowFor = (date: Day) =>
    dailyFlows[date] ??
    (journal.entries[date]?.flowRecorded ? journal.entries[date]!.flow : 'unspecified');
  useEffect(() => {
    setFlowPage(0);
    setFlowDay(null);
  }, [start, end]);
  return (
    <View style={{ gap: 18 }}>
      <Button secondary label={closeLabel} onPress={close} />
      {saveStatus}
      <ScreenHeading focusKey={!!result} style={common.heading}>
        Add a period
      </ScreenHeading>
      {result ? (
        <>
          <Text accessibilityLiveRegion="polite" style={common.body}>
            {result}
          </Text>
          <Text style={common.body}>
            You can add or change flow details later by opening any day in your calendar.
          </Text>
          <Button
            label="Add another period"
            onPress={() => {
              setStart('');
              setEnd(null);
              setDailyFlows({});
              setFlowPage(0);
              setResult('');
              setError('');
              setChoosing('start');
              onViewChange();
            }}
          />
          <Button secondary label={closeLabel} onPress={close} />
        </>
      ) : (
        <>
          <Text style={common.body}>
            Choose the first and last day together. Flow details are optional. If you only remember
            the start, leave the finish blank.
          </Text>
          <View style={common.wrap}>
            <Button
              secondary
              label={`Start: ${start ? label(start) : 'Choose date'}`}
              style={{ flexGrow: 1 }}
              onPress={() => {
                setChoosing('start');
                if (start) setMonth(monthKey(start));
              }}
            />
            <Button
              secondary
              label={`Finish: ${end ? label(end) : 'Not entered'}`}
              style={{ flexGrow: 1 }}
              onPress={() => {
                setChoosing('end');
                if (end || start) setMonth(monthKey(end ?? start));
              }}
            />
          </View>
          {choosing && (
            <View style={[common.card, { gap: 12 }]}>
              <Text accessibilityLiveRegion="polite" style={common.label}>
                {choosing === 'start' ? 'Choose the first day' : 'Choose the last day'}
              </Text>
              <Button
                secondary
                label={
                  formatDay(month, { month: 'long', year: 'numeric' }) + ' · choose month / year'
                }
                onPress={() => setMonthPicker(!monthPicker)}
              />
              {monthPicker ? (
                <>
                  <View style={common.wrap}>
                    <Button
                      secondary
                      label="Previous year"
                      disabled={month.slice(0, 4) === '1900'}
                      onPress={() => setMonth(monthKey(month, -12))}
                    />
                    <Button
                      secondary
                      label="Next year"
                      disabled={month.slice(0, 4) >= today.slice(0, 4)}
                      onPress={() => setMonth(monthKey(month, 12))}
                    />
                  </View>
                  <View style={common.wrap}>
                    {Array.from({ length: 12 }, (_, i) => {
                      const m = `${month.slice(0, 4)}-${String(i + 1).padStart(2, '0')}-01`;
                      return (
                        <Chip
                          key={m}
                          label={formatDay(m, { month: 'short' })}
                          accessibilityLabel={formatDay(m, { month: 'long', year: 'numeric' })}
                          selected={m === month}
                          disabled={m > today}
                          onPress={() => {
                            setMonth(m);
                            setMonthPicker(false);
                          }}
                        />
                      );
                    })}
                  </View>
                </>
              ) : (
                <>
                  <View style={common.wrap}>
                    <Button
                      secondary
                      label="Previous month"
                      disabled={month === '1900-01-01'}
                      onPress={() => setMonth(monthKey(month, -1))}
                    />
                    <Button
                      secondary
                      label="Next month"
                      disabled={month >= monthKey(today)}
                      onPress={() => setMonth(monthKey(month, 1))}
                    />
                  </View>
                  <View style={{ flexDirection: 'row' }}>
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                      <Text
                        key={i}
                        style={[common.small, { flex: 1, minWidth: 0, textAlign: 'center' }]}
                      >
                        {day}
                      </Text>
                    ))}
                  </View>
                  <CalendarWeeks month={month}>
                    {(day, i) => {
                      const selected = !!day && (day === start || day === end);
                      const inRange = !!day && !!start && !!end && day >= start && day <= end;
                      return (
                        <View key={day ?? `blank${i}`} style={{ flex: 1, minWidth: 0, padding: 1 }}>
                          {day && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`${choosing === 'start' ? 'Start' : 'Finish'} ${label(day)}`}
                              aria-pressed={selected}
                              accessibilityState={{
                                selected,
                                disabled:
                                  day > today || (choosing === 'end' && !!start && day < start),
                              }}
                              disabled={
                                day > today || (choosing === 'end' && !!start && day < start)
                              }
                              onPress={() => {
                                setError('');
                                if (choosing === 'start') {
                                  setStart(day);
                                  if (end && end < day) setEnd(null);
                                  setChoosing('end');
                                } else {
                                  setEnd(day);
                                  setChoosing(start ? null : 'start');
                                }
                              }}
                              style={{
                                minHeight: 44,
                                justifyContent: 'center',
                                alignItems: 'center',
                                borderRadius: 8,
                                backgroundColor: selected
                                  ? colors.plumDark
                                  : inRange
                                    ? colors.accentSoft
                                    : colors.paper,
                                opacity:
                                  day > today || (choosing === 'end' && !!start && day < start)
                                    ? 0.35
                                    : 1,
                              }}
                            >
                              <Text
                                style={[
                                  common.body,
                                  { color: selected ? colors.onAccent : colors.ink },
                                ]}
                              >
                                {Number(day.slice(-2))}
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      );
                    }}
                  </CalendarWeeks>
                </>
              )}
              {!!start && (
                <Button
                  secondary
                  label="Only record the start for now"
                  onPress={() => {
                    setEnd(null);
                    setChoosing(null);
                  }}
                />
              )}
            </View>
          )}
          {!!start && !choosing && (
            <View style={[common.card, { gap: 12 }]}>
              <Text accessibilityRole="header" style={common.label}>
                Daily flow · optional
              </Text>
              <Text style={common.small}>
                Leave the level unset if you don’t remember. Other daily details are kept.
              </Text>
              {!days.length && (
                <Text accessibilityRole="alert" style={common.error}>
                  Choose up to 366 days, with the finish on or after the start.
                </Text>
              )}
              {days.slice(page * 20, page * 20 + 20).map((date) => {
                const existing = journal.entries[date];
                const conflict =
                  existing?.flowRecorded &&
                  (existing.flow === 'none' || existing.flow === 'spotting');
                return (
                  <View
                    key={date}
                    style={{ gap: 6, borderTopWidth: 1, borderColor: colors.line, paddingTop: 10 }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <View style={{ minWidth: 90, flexBasis: 90, flexGrow: 1 }}>
                        <Text style={common.label}>
                          {formatDay(date, { month: 'short', day: 'numeric' })}
                        </Text>
                        <Text style={common.small}>
                          {date === start
                            ? 'First day'
                            : date === end
                              ? 'Last day'
                              : formatDay(date, { weekday: 'long' })}
                        </Text>
                      </View>
                      <Button
                        secondary
                        icon={ChevronDown}
                        label={FLOW_LABELS[flowFor(date)]}
                        accessibilityLabel={`Flow on ${label(date)}: ${FLOW_LABELS[flowFor(date)]}`}
                        disabled={!!conflict}
                        onPress={() => setFlowDay(date)}
                        style={{ flexBasis: 185, flexGrow: 2 }}
                      />
                    </View>
                    {conflict && (
                      <Text style={common.error}>
                        Recorded {FLOW_LABELS[existing.flow].toLowerCase()}. Review this day in the
                        daily journal before saving this range.
                      </Text>
                    )}
                  </View>
                );
              })}
              {days.length > 20 && (
                <>
                  <Text accessibilityLiveRegion="polite" style={common.small}>
                    Days {page * 20 + 1}–{Math.min(days.length, page * 20 + 20)} of {days.length}.
                    All pages are saved together.
                  </Text>
                  <View style={common.wrap}>
                    <Button
                      secondary
                      label="Previous days"
                      disabled={page === 0}
                      onPress={() => {
                        setFlowPage(page - 1);
                        onViewChange();
                      }}
                    />
                    <Button
                      secondary
                      label="Next days"
                      disabled={page === lastPage}
                      onPress={() => {
                        setFlowPage(page + 1);
                        onViewChange();
                      }}
                    />
                  </View>
                </>
              )}
              <Text style={common.small}>
                Saving dates records bleeding. An unset level does not mean “No bleeding”.
              </Text>
            </View>
          )}
          {!!start && (
            <Text style={common.label}>
              {end
                ? `${label(start)} – ${label(end)} · ${daysBetween(start, end) + 1} period days`
                : `${label(start)} · start only`}
            </Text>
          )}
          {!!error && (
            <Text accessibilityRole="alert" style={common.error}>
              {error}
            </Text>
          )}
          <Button
            label="Save period"
            disabled={!days.length || !!choosing}
            onPress={() => {
              try {
                let changed = false;
                update((current) => {
                  const next = applyPeriodRange(
                    current,
                    {
                      start,
                      end,
                      flow: 'unspecified',
                      dailyFlows: Object.fromEntries(
                        Object.entries(dailyFlows).filter(
                          ([date]) => date >= start && date <= (end ?? start),
                        ),
                      ),
                    },
                    today,
                  );
                  changed = next !== current;
                  return changed ? { ...next, selectedDate: start } : next;
                });
                setResult(
                  changed
                    ? `Period added: ${label(start)}${end ? ` – ${label(end)}` : ' (start only)'}. Check the save status above.`
                    : 'This period is already recorded. No duplicate was added.',
                );
                setError('');
                onViewChange();
              } catch (e) {
                setError(e instanceof Error ? e.message : 'Could not add the period.');
              }
            }}
          />
          <Button secondary label="Cancel" onPress={close} />
        </>
      )}
      <Modal
        visible={flowDay !== null}
        transparent
        animationType="none"
        onRequestClose={() => setFlowDay(null)}
      >
        <View
          style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#00000066' }}
        >
          <View
            accessibilityViewIsModal
            style={[
              common.card,
              { maxHeight: '90%', width: '100%', maxWidth: 460, alignSelf: 'center', gap: 12 },
            ]}
          >
            <Text accessibilityRole="header" style={common.heading}>
              Flow · {flowDay ? label(flowDay) : ''}
            </Text>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
              {flowDay &&
                PERIOD_FLOWS.map((value) => (
                  <Chip
                    key={value}
                    label={FLOW_LABELS[value]}
                    selected={flowFor(flowDay) === value}
                    onPress={() => {
                      setDailyFlows((previous) => ({ ...previous, [flowDay]: value }));
                      setFlowDay(null);
                    }}
                  />
                ))}
              {flowDay && dailyFlows[flowDay] !== undefined && (
                <Button
                  quiet
                  label="Keep existing flow"
                  onPress={() => {
                    setDailyFlows((previous) => {
                      const next = { ...previous };
                      delete next[flowDay];
                      return next;
                    });
                    setFlowDay(null);
                  }}
                />
              )}
            </ScrollView>
            <Button secondary label="Cancel flow change" onPress={() => setFlowDay(null)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
