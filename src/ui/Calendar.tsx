import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  ScrollView,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { formatDay, monthKey, validDay, type Day } from '../domain/dates';
import { hasEntry, FLOW_LABELS, type Journal } from '../domain/journal';
import { cycleDayLookup, flowState } from '../domain/history';
import { Button, Chip } from './components';
import { useTheme } from './theme';
import { CalendarWeeks } from './CalendarWeeks';
import { ScreenHeading } from './ScreenHeading';

export type CalendarView = 'year' | 'month';
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function DayGrid({
  journal,
  month,
  today,
  mini,
  cellHeight = 70,
  dayNumber,
  onOpenDay,
}: {
  journal: Journal;
  month: Day;
  today: Day;
  mini: boolean;
  cellHeight?: number;
  dayNumber: (day: Day) => number | null;
  onOpenDay: (day: Day) => void;
}) {
  const { colors, common } = useTheme();
  return (
    <>
      <View style={{ flexDirection: 'row', marginBottom: 5 }}>
        {WEEKDAYS.map((label, index) => (
          <Text
            key={index}
            style={[
              common.small,
              { flex: 1, minWidth: 0, textAlign: 'center', fontSize: mini ? 9 : 11 },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
      <CalendarWeeks month={month}>
        {(day, index) => {
          const medicalCount = day
            ? journal.medicalRecords.filter((record) => record.date === day).length
            : 0;
          const entry = day ? journal.entries[day] : undefined;
          const state = flowState(entry);
          const chosen = day === journal.selectedDate;
          const cycle = day ? dayNumber(day) : null;
          const shade = chosen
            ? colors.plumDark
            : state === 'bleeding'
              ? colors.rose
              : state === 'spotting'
                ? colors.sand
                : state === 'none'
                  ? colors.sage
                  : 'transparent';
          const textColor = chosen
            ? colors.onAccent
            : state === 'bleeding'
              ? colors.roseInk
              : colors.ink;
          const content = day && (
            <>
              <Text
                style={{
                  fontSize: mini ? 10 : 15,
                  color: textColor,
                  fontWeight: chosen || day === today ? '700' : '400',
                }}
              >
                {Number(day.slice(-2))}
              </Text>
              {!mini && (
                <View style={{ height: 4, flexDirection: 'row', gap: 3 }}>
                  {(day === today || hasEntry(entry) || medicalCount > 0) && (
                    <View
                      style={{
                        width: entry?.periodStart ? 9 : 4,
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: chosen ? colors.onAccent : colors.plum,
                      }}
                    />
                  )}
                </View>
              )}
            </>
          );
          return (
            <View
              key={day ?? `blank-${index}`}
              style={{
                flex: 1,
                minWidth: 0,
                height: mini ? 26 : cellHeight,
                padding: mini ? 1 : 2,
              }}
            >
              {day &&
                (mini ? (
                  <View
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: shade,
                      borderRadius: 4,
                      minHeight: 19,
                      opacity: day > today ? 0.4 : 1,
                    }}
                  >
                    {content}
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${formatDay(day, { month: 'long', day: 'numeric', year: 'numeric' })}${day === today ? ', today' : ''}${cycle === null ? '' : `, cycle day ${cycle}`}, ${state === 'unknown' ? 'flow not logged' : state === 'none' ? 'no bleeding' : entry && FLOW_LABELS[entry.flow]}${hasEntry(entry) ? ', logged' : ''}${medicalCount ? `, ${medicalCount} medical records` : ''}`}
                    accessibilityState={{ selected: chosen }}
                    aria-pressed={chosen}
                    onPress={() => onOpenDay(day)}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: cellHeight - 4,
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                      backgroundColor: shade,
                      borderRadius: 10,
                      borderWidth: chosen || day === today ? 1.5 : 0,
                      borderColor: colors.plum,
                      opacity: pressed ? 0.65 : day > today && !chosen ? 0.45 : 1,
                    })}
                  >
                    {content}
                  </Pressable>
                ))}
            </View>
          );
        }}
      </CalendarWeeks>
    </>
  );
}
export interface CalendarHandle {
  top(): void;
  rememberPosition(open: () => void): void;
  restorePosition(): void;
}
export type CalendarNavigation = {
  homeMonth: Day;
  archive: boolean;
  archiveMonth: Day;
  archiveView: CalendarView;
  year: number;
};
export function initialCalendarNavigation(today: Day): CalendarNavigation {
  return {
    homeMonth: monthKey(today),
    archive: false,
    archiveMonth: monthKey(today),
    archiveView: 'month',
    year: Number(today.slice(0, 4)),
  };
}
export const Calendar = forwardRef<
  CalendarHandle,
  {
    journal: Journal;
    today: Day;
    onSelect: (date: Day) => void;
    onOpenDay: (date: Day) => void;
    compact: boolean;
    navigation: CalendarNavigation;
    changeNavigation: (value: CalendarNavigation) => void;
    active: boolean;
    header: React.ReactNode;
    addPeriod: () => void;
    explore: React.ReactNode;
  }
>(function Calendar(
  {
    journal,
    today,
    onSelect,
    onOpenDay,
    compact,
    navigation,
    changeNavigation,
    active,
    header,
    addPeriod,
    explore,
  },
  ref,
) {
  const { colors, common, dark } = useTheme();
  const { fontScale } = useWindowDimensions();
  const cellHeight = Math.ceil(48 * Math.max(1, fontScale));
  const selected = journal.selectedDate;
  const currentMonth = monthKey(today);
  const nearMonths = useMemo(
    () => [-1, 0, 1].map((n) => monthKey(currentMonth, n)).filter(validDay),
    [currentMonth],
  );
  const shownHome = nearMonths.includes(navigation.homeMonth) ? navigation.homeMonth : currentMonth;
  const scroll = useRef<ScrollView>(null);
  const offset = useRef(0);
  const savedOffset = useRef(0);
  const previousSelection = useRef(selected);
  const [jump, setJump] = useState(false);
  const [dateInput, setDateInput] = useState(selected);
  const [error, setError] = useState('');
  const dayNumber = useMemo(() => cycleDayLookup(journal, today), [journal, today]);
  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: false });
  const returnHome = () => {
    changeNavigation({ ...navigation, archive: false });
    setJump(false);
    setError('');
    toTop();
  };
  useImperativeHandle(ref, () => ({
    top: returnHome,
    rememberPosition: (open) => {
      savedOffset.current = offset.current;
      open();
    },
    restorePosition: () => {
      requestAnimationFrame(() =>
        scroll.current?.scrollTo({ y: savedOffset.current, animated: false }),
      );
    },
  }));
  useEffect(() => {
    if (!nearMonths.includes(navigation.homeMonth))
      changeNavigation({ ...navigation, homeMonth: currentMonth });
  }, [currentMonth, navigation.homeMonth]);
  useEffect(() => {
    if (previousSelection.current === selected) return;
    previousSelection.current = selected;
    const target = monthKey(selected);
    // Adjacent-day editing may cross a month; keep its date visible on return.
    if (navigation.archive) {
      if (target !== navigation.archiveMonth)
        changeNavigation({ ...navigation, archiveMonth: target, year: Number(target.slice(0, 4)) });
    } else if (nearMonths.includes(target)) {
      if (target !== shownHome) changeNavigation({ ...navigation, homeMonth: target });
    } else
      changeNavigation({
        ...navigation,
        archive: true,
        archiveMonth: target,
        archiveView: 'month',
        year: Number(target.slice(0, 4)),
      });
  }, [selected]);
  useEffect(() => {
    if (!active || !navigation.archive) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      returnHome();
      return true;
    });
    return () => listener.remove();
  }, [active, navigation]);
  const goToday = () => {
    changeNavigation({ ...navigation, archive: false, homeMonth: currentMonth });
    onSelect(today);
    toTop();
  };
  const goDate = () => {
    if (!validDay(dateInput)) {
      setError('Use a real date from 1900 to 2199, like 2026-10-09.');
      return;
    }
    changeNavigation({
      ...navigation,
      archive: true,
      archiveMonth: monthKey(dateInput),
      archiveView: 'month',
      year: Number(dateInput.slice(0, 4)),
    });
    onSelect(dateInput);
    setJump(false);
    setError('');
    toTop();
  };
  const legend = (
    <View style={[common.wrap, { gap: 10, marginTop: 10 }]}>
      {[
        [colors.rose, 'Bleeding'],
        [colors.sand, 'Spotting'],
        [colors.sage, 'No bleeding'],
        [colors.paper, 'Not logged'],
      ].map(([color, label]) => (
        <View key={label} style={[common.row, { gap: 5 }]}>
          <View
            style={{
              width: 10,
              height: 10,
              backgroundColor: color,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          />
          <Text style={common.small}>{label}</Text>
        </View>
      ))}
    </View>
  );
  const selectedCaption = (
    <Text accessibilityLiveRegion="polite" style={common.small}>
      Selected: {formatDay(selected, { month: 'short', day: 'numeric', year: 'numeric' })} ·{' '}
      {dayNumber(selected) === null ? 'Cycle day unknown' : `Cycle day ${dayNumber(selected)}`}
    </Text>
  );
  const monthGrid = (date: Day) => (
    <DayGrid
      journal={journal}
      month={date}
      today={today}
      mini={false}
      cellHeight={cellHeight}
      dayNumber={dayNumber}
      onOpenDay={onSelect}
    />
  );
  return (
    <ScrollView
      ref={scroll}
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      onScroll={(event) => {
        offset.current = event.nativeEvent.contentOffset.y;
      }}
      contentContainerStyle={{
        width: '100%',
        maxWidth: 1100,
        alignSelf: 'center',
        paddingHorizontal: compact ? 16 : 28,
        paddingTop: 16,
        paddingBottom: 32,
        gap: 14,
      }}
    >
      {navigation.archive ? (
        <>
          <Button
            secondary
            icon={ArrowLeft}
            label="Back to Calendar"
            onPress={returnHome}
            style={{ alignSelf: 'flex-start' }}
          />
          <ScreenHeading style={common.heading}>Calendar history</ScreenHeading>
          <View style={common.wrap}>
            {(['month', 'year'] as const).map((view) => (
              <Chip
                key={view}
                label={view === 'month' ? 'Month' : 'Year'}
                selected={navigation.archiveView === view}
                onPress={() => {
                  changeNavigation({ ...navigation, archiveView: view });
                  setJump(false);
                  toTop();
                }}
              />
            ))}
            <Button
              quiet
              label="Find date"
              onPress={() => {
                setJump(!jump);
                setDateInput(selected);
                setError('');
              }}
            />
          </View>
          {jump && (
            <View style={{ gap: 8 }}>
              <TextInput
                style={common.input}
                value={dateInput}
                onChangeText={setDateInput}
                accessibilityLabel="Jump to date"
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.muted}
                keyboardAppearance={dark ? 'dark' : 'light'}
                maxLength={10}
                onSubmitEditing={goDate}
              />
              <Button label="Go to date" onPress={goDate} />
              {!!error && (
                <Text accessibilityRole="alert" style={common.error}>
                  {error}
                </Text>
              )}
            </View>
          )}
          {navigation.archiveView === 'year' ? (
            <>
              <View style={[common.between, { flexWrap: 'wrap', gap: 8 }]}>
                <Button
                  secondary
                  label="Previous year"
                  disabled={navigation.year <= 1900}
                  onPress={() => changeNavigation({ ...navigation, year: navigation.year - 1 })}
                />
                <Text accessibilityRole="header" style={common.heading}>
                  {navigation.year}
                </Text>
                <Button
                  secondary
                  label="Next year"
                  disabled={navigation.year >= 2199}
                  onPress={() => changeNavigation({ ...navigation, year: navigation.year + 1 })}
                />
              </View>
              <View style={common.wrap}>
                {Array.from(
                  { length: 12 },
                  (_, i) => `${navigation.year}-${String(i + 1).padStart(2, '0')}-01`,
                ).map((date) => (
                  <Pressable
                    key={date}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${formatDay(date, { month: 'long', year: 'numeric' })}`}
                    onPress={() => {
                      changeNavigation({ ...navigation, archiveMonth: date, archiveView: 'month' });
                      toTop();
                    }}
                    style={{
                      width: compact ? '47%' : '31%',
                      flexGrow: 1,
                      padding: 8,
                      borderWidth: 1,
                      borderColor: colors.line,
                      borderRadius: 12,
                      backgroundColor: colors.paper,
                    }}
                  >
                    <Text style={common.label}>{formatDay(date, { month: 'long' })}</Text>
                    <View
                      pointerEvents="none"
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      aria-hidden
                    >
                      <DayGrid
                        journal={journal}
                        month={date}
                        today={today}
                        mini
                        dayNumber={dayNumber}
                        onOpenDay={onSelect}
                      />
                    </View>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <View style={[common.card, { padding: 12 }]}>
              <View style={[common.between, { gap: 6, marginBottom: 12 }]}>
                <Button
                  quiet
                  icon={ChevronLeft}
                  label=""
                  accessibilityLabel="Previous month"
                  disabled={!validDay(monthKey(navigation.archiveMonth, -1))}
                  onPress={() => {
                    const date = monthKey(navigation.archiveMonth, -1);
                    changeNavigation({
                      ...navigation,
                      archiveMonth: date,
                      year: Number(date.slice(0, 4)),
                    });
                  }}
                />
                <Text
                  accessibilityRole="header"
                  style={[common.label, { flex: 1, textAlign: 'center', fontSize: 17 }]}
                >
                  {formatDay(navigation.archiveMonth, { month: 'long', year: 'numeric' })}
                </Text>
                <Button
                  quiet
                  icon={ChevronRight}
                  label=""
                  accessibilityLabel="Next month"
                  disabled={!validDay(monthKey(navigation.archiveMonth, 1))}
                  onPress={() => {
                    const date = monthKey(navigation.archiveMonth, 1);
                    changeNavigation({
                      ...navigation,
                      archiveMonth: date,
                      year: Number(date.slice(0, 4)),
                    });
                  }}
                />
              </View>
              {monthGrid(navigation.archiveMonth)}
              {legend}
            </View>
          )}
          {selectedCaption}
          <Button
            secondary
            label="Add Details"
            accessibilityLabel={`Add Details for ${formatDay(selected, { month: 'long', day: 'numeric', year: 'numeric' })}`}
            onPress={() => onOpenDay(selected)}
          />
        </>
      ) : (
        <View
          style={{
            flexDirection: compact ? 'column' : 'row',
            gap: compact ? 14 : 20,
            alignItems: compact ? 'stretch' : 'flex-start',
          }}
        >
          <View style={compact ? undefined : { width: 280 }}>{header}</View>
          <View style={{ flex: 1, minWidth: 0, gap: 12 }}>
            <View style={common.between}>
              <Text accessibilityRole="header" style={[common.heading, { flexShrink: 1 }]}>
                Your calendar
              </Text>
              <Button quiet label="Today" onPress={goToday} />
            </View>
            <View style={[common.row, { alignItems: 'stretch' }]}>
              <Button label="Add period" onPress={addPeriod} style={{ flex: 1 }} />
              <Button
                secondary
                label="Add Details"
                accessibilityLabel={`Add Details for ${formatDay(selected, { month: 'long', day: 'numeric', year: 'numeric' })}`}
                onPress={() => onOpenDay(selected)}
                style={{ flex: 1 }}
              />
            </View>
            <View style={[common.between, { flexWrap: 'wrap', gap: 4 }]}>
              <Text style={[common.label, { color: colors.plumDark }]}>Month</Text>
              <Button
                quiet
                label="Calendar history"
                icon={ChevronRight}
                onPress={() => {
                  changeNavigation({ ...navigation, archive: true });
                  toTop();
                }}
              />
            </View>
            <View style={[common.card, { padding: 12, gap: 10 }]}>
              <View style={common.wrap}>
                {nearMonths.map((date) => (
                  <Chip
                    key={date}
                    label={formatDay(date, {
                      month: 'short',
                      ...(date.slice(0, 4) !== currentMonth.slice(0, 4) ? { year: '2-digit' } : {}),
                    })}
                    accessibilityLabel={`Show ${formatDay(date, { month: 'long', year: 'numeric' })}`}
                    selected={shownHome === date}
                    onPress={() => changeNavigation({ ...navigation, homeMonth: date })}
                  />
                ))}
              </View>
              <Text
                accessibilityRole="header"
                style={[common.label, { textAlign: 'center', fontSize: 17 }]}
              >
                {formatDay(shownHome, { month: 'long', year: 'numeric' })}
              </Text>
              {monthGrid(shownHome)}
              {legend}
              {selectedCaption}
              <Text style={common.small}>Select a date, then Add Details.</Text>
            </View>
            {explore}
          </View>
        </View>
      )}
    </ScrollView>
  );
});
