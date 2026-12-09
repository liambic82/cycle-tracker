import { ScreenHeading } from './src/ui/ScreenHeading';
import { useReducedMotion } from './src/ui/useReducedMotion';
import { HormoneGuide } from './src/ui/HormoneGuide';
import { ActionRow } from './src/ui/ActionRow';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScreenActionsContext } from './src/ui/ScreenActionsContext';
import { JournalEditorContext } from './src/ui/JournalEditorContext';
import {
  ActivityIndicator,
  BackHandler,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  CalendarDays,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  CircleAlert,
  Flower2,
  LockKeyhole,
  Pill,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { useJournal } from './src/data/useJournal';
import { useScreenPrivacy } from './src/data/useScreenPrivacy';
import app from './app.json';
import { addCustomSymptom, cycleDay, starts, updateEntry } from './src/domain/journal';
import { formatDay, toDay, type Day } from './src/domain/dates';
import { AuthGate } from './src/ui/AuthGate';
import { Calendar, initialCalendarNavigation, type CalendarHandle } from './src/ui/Calendar';
import { cycleDayLookup } from './src/domain/history';
import { DayEditor, type DayEditorHandle } from './src/ui/DayEditor';
import { History } from './src/ui/History';
import { DataSettings } from './src/ui/DataSettings';
import { AlertsScreen } from './src/ui/AlertsScreen';
import { onReminderOpen } from './src/data/reminders';
import { UndoNotice } from './src/ui/UndoNotice';
import { Medications } from './src/ui/Medications';
import { CycleContext } from './src/ui/CycleContext';
import { PeriodEstimate } from './src/ui/PeriodEstimate';
import { PeriodRangeEditor } from './src/ui/PeriodRangeEditor';
import { Brand, Button } from './src/ui/components';
import { BrandLoading } from './src/ui/TrifelleLogo';
import { useTheme, serif } from './src/ui/theme';
import { AppearanceProvider, useAppearance } from './src/ui/AppearanceProvider';
import { AppearanceBackdrop } from './src/ui/AppearanceBackdrop';
import { InteractionBoundary } from './src/ui/InteractionBoundary';

type Page = 'calendar' | 'history' | 'medications' | 'data';
const NAV: Array<{ id: Page; label: string; icon: LucideIcon }> = [
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'history', label: 'Your history', icon: ChartNoAxesCombined },
  { id: 'medications', label: 'Medications', icon: Pill },
  { id: 'data', label: 'Your data', icon: ShieldCheck },
];

function CycleApp() {
  const reducedMotion = useReducedMotion();
  const { colors, common } = useTheme();
  const state = useJournal();
  const { setDemo } = useAppearance();
  useEffect(() => {
    setDemo(state.demo);
  }, [state.demo, setDemo]);
  const { width, fontScale } = useWindowDimensions();
  const desktop = width >= 900;
  const [navigationWidth, setNavigationWidth] = useState(width);
  // Reserve the full longest 10-point label plus the button's horizontal padding.
  // Reflow instead of shrinking, truncating, or splitting a word at larger system text sizes.
  const minimumTabWidth = 60 * Math.max(1, fontScale) + 20;
  const navigationColumns =
    navigationWidth >= minimumTabWidth * 4 ? 4 : navigationWidth >= minimumTabWidth * 2 ? 2 : 1;
  const [calendarNavigation, setCalendarNavigation] = useState(() =>
    initialCalendarNavigation(toDay(new Date())),
  );
  const calendarScroll = useRef<CalendarHandle>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [page, setPage] = useState<Page>('calendar');
  const [editing, setEditing] = useState(false);
  const [learning, setLearning] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [addingPeriod, setAddingPeriod] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [requestedAlerts, setRequestedAlerts] = useState(false);
  useEffect(() => onReminderOpen(() => setRequestedAlerts(true)), []);
  const mainScroll = useRef<ScrollView>(null);
  const mainContent = useRef<View>(null);
  const [screenActions, setScreenActions] = useState<React.ReactNode>(null);
  const screenActive = useRef(false);
  screenActive.current =
    !!state.journal &&
    !state.obscured &&
    !state.busy &&
    !state.recoveryError &&
    page === 'data' &&
    !alertsOpen &&
    !editing;
  const screenLayout = useMemo(
    () => ({
      setActions: setScreenActions,
      isActive: () => screenActive.current,
      scrollTo: (target: View | Text) => {
        const scroll = mainScroll.current;
        const content = mainContent.current;
        if (!scroll || !content) return;
        target.measureLayout(
          content,
          (_x, y) => scroll.scrollTo({ y: Math.max(0, y - 12), animated: false }),
          () => {},
        );
      },
    }),
    [],
  );
  const editorScroll = useRef<ScrollView>(null);
  const editorBack = useRef<DayEditorHandle>(null);
  const draftCancel = useRef<(() => void) | null>(null);
  const [draftAction, setDraftAction] = useState<string | null>(null);
  const registerDraft = useCallback((cancel: () => void, action: string) => {
    draftCancel.current = cancel;
    setDraftAction(action);
    return () => {
      if (draftCancel.current === cancel) {
        draftCancel.current = null;
        setDraftAction(null);
      }
    };
  }, []);
  const [today, setToday] = useState(toDay(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setToday(toDay(new Date())), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!state.journal || state.recoveryError) {
      setEditing(false);
      setLearning(false);
      setEstimating(false);
      setAddingPeriod(false);
      setAlertsOpen(false);
      setPage('calendar');
    }
    setCalendarNavigation(initialCalendarNavigation(toDay(new Date())));
  }, [!!state.journal, state.recoveryError]);
  useEffect(() => {
    if (state.journal && !state.recoveryError && requestedAlerts && !draftAction) {
      setEditing(false);
      setPage('data');
      setAlertsOpen(true);
      setRequestedAlerts(false);
      mainScroll.current?.scrollTo({ y: 0, animated: false });
    }
  }, [!!state.journal, state.recoveryError, requestedAlerts, draftAction]);
  useEffect(() => {
    if ((!learning && !estimating) || page !== 'calendar') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setLearning(false);
      setEstimating(false);
      mainScroll.current?.scrollTo({ y: 0, animated: false });
      return true;
    });
    return () => listener.remove();
  }, [learning, estimating, page]);

  if (state.loading)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
          backgroundColor: colors.background,
        }}
      >
        <BrandLoading />
      </View>
    );
  if (!state.journal || state.recoveryError)
    return (
      <AuthGate
        exists={state.exists || !!state.recoveryError}
        busy={state.busy}
        authProgress={state.authProgress}
        error={state.error}
        recoveryError={state.recoveryError}
        retryRecovery={state.retryRecovery}
        start={state.start}
        explore={state.explore}
        restore={state.restore}
        biometricEnabled={state.biometricEnabled}
        biometricAvailable={state.biometricAvailable}
        unlockBiometric={state.unlockBiometric}
      />
    );
  const journal = state.journal;
  const day = cycleDay(journal, today);
  const selectedCycleDay = cycleDayLookup(journal, today)(journal.selectedDate);
  const lastStart = starts(journal, today).at(-1);
  const select = (date: Day) => {
    const open = () => {
      state.selectDate(date);
      setEditing(true);
    };
    if (calendarScroll.current) calendarScroll.current.rememberPosition(open);
    else open();
  };
  const closeDay = () => {
    setEditing(false);
    calendarScroll.current?.restorePosition();
  };
  // History and sleep links retain their originating page behind the editor.
  const showDay = select;
  const logToday = () => showDay(today);
  const goToCalendar = () => {
    if (editing || state.obscured || state.busy) return;
    setLearning(false);
    setEstimating(false);
    setAddingPeriod(false);
    setAlertsOpen(false);
    setPage('calendar');
    setCalendarNavigation((value) => ({ ...value, archive: false }));
    calendarScroll.current?.top();
  };
  const undoNotice = state.deleted ? (
    <UndoNotice date={state.deleted.date} undo={state.undoDelete} dismiss={state.dismissUndo} />
  ) : null;
  const saveStatus = (
    <View style={[common.row, { gap: 6, flexShrink: 1 }]}>
      {state.status === 'Saving…' ? (
        <ActivityIndicator size="small" color={colors.plum} />
      ) : state.status === 'Not saved' ? (
        <CircleAlert size={15} color={colors.error} />
      ) : (
        <Check size={15} color={colors.sageInk} />
      )}
      <Text accessibilityLiveRegion="polite" style={[common.small, { flexShrink: 1 }]}>
        {state.status}
      </Text>
    </View>
  );
  const editor = (
    <DayEditor
      backRef={editorBack}
      key={journal.selectedDate}
      journal={journal}
      today={today}
      undoNotice={undoNotice}
      saveStatus={saveStatus}
      demo={state.demo}
      onViewChange={() => {
        if (editing) editorScroll.current?.scrollTo({ y: 0, animated: false });
      }}
      onSelectDate={(date) => {
        state.selectDate(date);
        editorScroll.current?.scrollTo({ y: 0, animated: false });
      }}
      onDelete={() => state.removeEntry(journal.selectedDate)}
      onPatch={(patch) => state.update((value) => updateEntry(value, value.selectedDate, patch))}
      onCustom={(symptom) => state.update((value) => addCustomSymptom(value, symptom))}
      onUpdate={state.update}
      onManageMedications={() => {
        setEditing(false);
        setPage('medications');
        mainScroll.current?.scrollTo({ y: 0, animated: false });
      }}
    />
  );
  const calendarHome = page === 'calendar' && !addingPeriod && !estimating && !learning;
  const home = (
    <Calendar
      ref={calendarScroll}
      journal={journal}
      today={today}
      compact={!desktop}
      navigation={calendarNavigation}
      changeNavigation={setCalendarNavigation}
      active={!editing && !state.obscured && !state.busy}
      onSelect={state.selectDate}
      onOpenDay={select}
      addPeriod={() => setAddingPeriod(true)}
      header={
        <View style={{ gap: 8 }}>
          <View style={[common.card, { padding: 12, gap: 2, backgroundColor: colors.accentSoft }]}>
            <View style={{ flexDirection: fontScale > 1.2 ? 'column' : 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={common.small}>
                  Today · {formatDay(today, { month: 'short', day: 'numeric' })}
                </Text>
                <Text
                  accessibilityRole="header"
                  style={[common.heading, { fontSize: 18, lineHeight: 24 }]}
                >
                  {day ? `Cycle day ${day}` : 'Cycle day unknown'}
                </Text>
              </View>
              <View
                style={{
                  flex: 1,
                  borderLeftWidth: fontScale > 1.2 ? 0 : 1,
                  borderTopWidth: fontScale > 1.2 ? 1 : 0,
                  borderColor: colors.line,
                  paddingLeft: fontScale > 1.2 ? 0 : 12,
                  paddingTop: fontScale > 1.2 ? 8 : 0,
                }}
              >
                <Text style={common.small}>
                  Selected · {formatDay(journal.selectedDate, { month: 'short', day: 'numeric' })}
                </Text>
                <Text
                  accessibilityLiveRegion="polite"
                  style={[common.heading, { fontSize: 18, lineHeight: 24 }]}
                >
                  {selectedCycleDay === null
                    ? 'Cycle day unknown'
                    : `Cycle day ${selectedCycleDay}`}
                </Text>
              </View>
            </View>
            <Text style={common.small}>
              Last period start:{' '}
              {lastStart
                ? formatDay(lastStart, { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Not recorded'}
            </Text>
            <HormoneGuide />
          </View>
          {journal.preferences.sleepAutomation.enabled && (
            <Text style={common.small} accessibilityLiveRegion="polite">
              {state.autoSleep.message ||
                (journal.preferences.sleepAutomation.lastCheck
                  ? `Sleep · ${journal.preferences.sleepAutomation.lastCheck.added} new, ${journal.preferences.sleepAutomation.lastCheck.review} to review at last check`
                  : 'Sleep import on unlock is on')}
              {' · Your data → Wearable sleep'}
            </Text>
          )}
        </View>
      }
      explore={
        <View>
          <ActionRow
            label="Explore"
            expanded={exploreOpen}
            onPress={() => setExploreOpen(!exploreOpen)}
          />
          {exploreOpen && (
            <View style={{ gap: 10, marginTop: 10 }}>
              <Button
                secondary
                icon={BookOpen}
                label="Cycle context"
                onPress={() => setLearning(true)}
              />
              <Button
                secondary
                icon={CalendarDays}
                label="Period estimate"
                onPress={() => setEstimating(true)}
              />
            </View>
          )}
        </View>
      }
    />
  );
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.background }}>
      {desktop && (
        <InteractionBoundary
          hidden={editing || state.obscured || state.busy}
          style={{
            width: 210,
            paddingHorizontal: 22,
            paddingVertical: 35,
            backgroundColor: colors.paper,
            borderRightWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Brand onPress={goToCalendar} />
          <Text style={[common.eyebrow, { marginTop: 45, marginBottom: 18, fontSize: 9 }]}>
            YOUR EVERYDAY COMPANION
          </Text>
          <View style={{ gap: 8 }}>
            {NAV.map(({ id, label, icon: Icon }) => (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityLabel={label}
                aria-selected={page === id}
                onPress={() => {
                  setLearning(false);
                  setEstimating(false);
                  setAddingPeriod(false);
                  setAlertsOpen(false);
                  setPage(id);
                  if (id === 'calendar') {
                    setCalendarNavigation((value) => ({ ...value, archive: false }));
                    calendarScroll.current?.top();
                  }
                }}
                style={{
                  minHeight: 49,
                  flexDirection: 'row',
                  gap: 12,
                  alignItems: 'center',
                  paddingHorizontal: 14,
                  borderRadius: 12,
                  backgroundColor: page === id ? colors.accentSoft : 'transparent',
                }}
              >
                <Icon
                  size={18}
                  strokeWidth={1.6}
                  color={page === id ? colors.plumDark : colors.muted}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: page === id ? '600' : '400',
                    color: page === id ? colors.plumDark : colors.muted,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flex: 1, minHeight: 40 }} />
          <View style={{ padding: 18, borderRadius: 17, backgroundColor: colors.sage, gap: 12 }}>
            <Flower2 size={26} color={colors.sageInk} strokeWidth={1.3} />
            <Text style={{ fontFamily: serif, fontSize: 19, lineHeight: 25, color: colors.ink }}>
              A space that’s{'\n'}yours.
            </Text>
            <Text style={[common.small, { fontSize: 11 }]}>
              Your journal stays on this device. Your story stays yours.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={state.demo ? 'Exit demo' : 'Lock journal'}
            onPress={state.lock}
            style={[common.row, { minHeight: 52, marginTop: 15, paddingHorizontal: 12 }]}
          >
            <LockKeyhole size={15} color={colors.muted} />
            <Text style={common.small}>{state.demo ? 'Exit demo' : 'Lock journal'}</Text>
          </Pressable>
          <Text style={[common.eyebrow, { fontSize: 8, marginLeft: 12, color: colors.muted }]}>
            EARLY PREVIEW · {app.expo.version}
          </Text>
        </InteractionBoundary>
      )}
      <InteractionBoundary
        style={{ flex: 1, minWidth: 0 }}
        hidden={editing || state.obscured || state.busy}
      >
        {!state.obscured && <AppearanceBackdrop personalUri={state.photo.uri} />}
        {!desktop && (
          <View
            style={[
              common.between,
              {
                paddingHorizontal: 21,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderColor: colors.line,
                backgroundColor: colors.paper,
              },
            ]}
          >
            <Brand small onPress={goToCalendar} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={state.demo ? 'Exit demo' : 'Lock journal'}
              onPress={state.lock}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <LockKeyhole size={20} color={colors.plum} />
            </Pressable>
          </View>
        )}
        {state.demo && (
          <View
            style={[
              common.between,
              {
                paddingHorizontal: desktop ? 32 : 20,
                paddingVertical: 10,
                backgroundColor: colors.sage,
                flexWrap: 'wrap',
              },
            ]}
          >
            <Text style={[common.small, { color: colors.sageInk }]}>
              Sample journal · All entries are fictional
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={state.lock}
              style={{ minHeight: 35, justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 12, color: colors.sageInk, fontWeight: '700' }}>
                Make it yours →
              </Text>
            </Pressable>
          </View>
        )}
        {!!state.error && (
          <View style={{ backgroundColor: colors.roseSoft, padding: 16, gap: 10 }}>
            <Text accessibilityRole="alert" style={common.error}>
              {state.error}
            </Text>
            <Button secondary label="Retry saving" onPress={state.retry} />
          </View>
        )}
        {!!state.reminderError && (
          <View style={{ backgroundColor: colors.roseSoft, padding: 16, gap: 10 }}>
            <Text accessibilityRole="alert" style={common.error}>
              {state.reminderError}
            </Text>
            {(page !== 'data' || !alertsOpen) && (
              <Button
                secondary
                label="Review reminders"
                onPress={() => {
                  setEditing(false);
                  setPage('data');
                  setAlertsOpen(true);
                }}
              />
            )}
          </View>
        )}
        <ScreenActionsContext.Provider value={screenLayout}>
          {calendarHome ? (
            home
          ) : (
            <ScrollView
              ref={mainScroll}
              style={{ flex: 1 }}
              contentContainerStyle={{
                padding: desktop ? 32 : 20,
                gap: 24,
                maxWidth: 1530,
                width: '100%',
                alignSelf: 'center',
                paddingBottom: 36,
              }}
              keyboardShouldPersistTaps="handled"
            >
              <View ref={mainContent} collapsable={false} style={{ gap: 24 }}>
                {!(page === 'data' && (alertsOpen || screenActions)) && (
                  <ScreenHeading accessibilityRole="header" style={common.heading}>
                    {page === 'calendar'
                      ? addingPeriod
                        ? 'Add period'
                        : estimating
                          ? 'Period estimate'
                          : 'Cycle context'
                      : page === 'history'
                        ? 'Your history'
                        : page === 'medications'
                          ? 'Medications'
                          : alertsOpen
                            ? 'Alerts'
                            : 'Your data'}
                  </ScreenHeading>
                )}
                {undoNotice}
                {page === 'calendar' && addingPeriod ? (
                  <PeriodRangeEditor
                    journal={journal}
                    today={today}
                    update={state.update}
                    saveStatus={saveStatus}
                    onViewChange={() => mainScroll.current?.scrollTo({ y: 0, animated: false })}
                    closeLabel="Back to calendar"
                    close={() => {
                      setAddingPeriod(false);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                ) : page === 'calendar' && estimating ? (
                  <PeriodEstimate
                    journal={journal}
                    today={today}
                    done={() => {
                      setEstimating(false);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                ) : page === 'calendar' && learning ? (
                  <CycleContext
                    journal={journal}
                    date={journal.selectedDate}
                    today={today}
                    doneLabel="Back to calendar"
                    done={() => {
                      setLearning(false);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                ) : page === 'history' ? (
                  <History journal={journal} today={today} openDay={showDay} />
                ) : page === 'medications' ? (
                  <Medications
                    openAlerts={() => {
                      setPage('data');
                      setAlertsOpen(true);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                    reminders={{
                      state: state.reminderState,
                      available: state.remindersAvailable,
                      demo: state.demo,
                      busy: state.busy,
                      error: state.reminderError,
                      setEnabled: state.setMedicationReminder,
                      refresh: state.refreshReminders,
                      stop: state.stopReminders,
                      test: state.testReminder,
                    }}
                    journal={journal}
                    today={today}
                    update={state.update}
                    openToday={logToday}
                    saveStatus={saveStatus}
                    onViewChange={() => mainScroll.current?.scrollTo({ y: 0, animated: false })}
                  />
                ) : alertsOpen ? (
                  <AlertsScreen
                    journal={journal}
                    today={today}
                    update={state.update}
                    saveStatus={saveStatus}
                    hidden={state.obscured || state.busy}
                    reminders={{
                      state: state.reminderState,
                      available: state.remindersAvailable,
                      demo: state.demo,
                      busy: state.busy,
                      error: state.reminderError,
                      setEnabled: state.setMedicationReminder,
                      refresh: state.refreshReminders,
                      stop: state.stopReminders,
                      test: state.testReminder,
                    }}
                    close={() => {
                      setAlertsOpen(false);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                    openPeriod={() => {
                      setAlertsOpen(false);
                      setPage('calendar');
                      setEstimating(false);
                      setLearning(false);
                      setAddingPeriod(true);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                    openMedications={() => {
                      setAlertsOpen(false);
                      setPage('medications');
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                ) : (
                  <DataSettings
                    openAlerts={() => {
                      setAlertsOpen(true);
                      mainScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                    autoSleep={state.autoSleep}
                    checkSleep={state.checkSleep}
                    saveStatus={saveStatus}
                    update={state.update}
                    photo={state.photo}
                    onViewChange={() => mainScroll.current?.scrollTo({ y: 0, animated: false })}
                    journal={journal}
                    demo={state.demo}
                    openDay={showDay}
                    backup={state.backup}
                    lock={state.lock}
                    erase={state.erase}
                    biometricEnabled={state.biometricEnabled}
                    biometricAvailable={state.biometricAvailable}
                    setBiometricUnlock={state.setBiometricUnlock}
                    setShowPerimenopause={(showPerimenopause) =>
                      state.update((value) => ({
                        ...value,
                        preferences: { ...value.preferences, showPerimenopause },
                      }))
                    }
                  />
                )}
              </View>
            </ScrollView>
          )}
        </ScreenActionsContext.Provider>
        {page === 'data' && !alertsOpen && screenActions}
        {!desktop && (
          <View
            onLayout={(event) => setNavigationWidth(event.nativeEvent.layout.width)}
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              borderTopWidth: 1,
              borderColor: colors.line,
              paddingTop: 7,
              backgroundColor: colors.paper,
            }}
          >
            {NAV.map(({ id, label, icon: Icon }) => (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityLabel={label}
                aria-selected={page === id}
                onPress={() => {
                  setLearning(false);
                  setEstimating(false);
                  setAddingPeriod(false);
                  setAlertsOpen(false);
                  setPage(id);
                  if (id === 'calendar') {
                    setCalendarNavigation((value) => ({ ...value, archive: false }));
                    calendarScroll.current?.top();
                  }
                }}
                style={{
                  width: `${100 / navigationColumns}%`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                  padding: 10,
                  minHeight: 59,
                }}
              >
                <Icon
                  size={20}
                  color={page === id ? colors.plumDark : colors.muted}
                  strokeWidth={1.7}
                />
                <Text
                  style={{
                    fontSize: 10,
                    textAlign: 'center',
                    fontWeight: page === id ? '700' : '400',
                    color: page === id ? colors.plumDark : colors.muted,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </InteractionBoundary>
      <Modal
        accessibilityLabel={`Daily journal for ${formatDay(journal.selectedDate, { month: 'long', day: 'numeric', year: 'numeric' })}`}
        visible={editing && !state.obscured && !state.busy}
        animationType={reducedMotion ? 'none' : 'slide'}
        presentationStyle="pageSheet"
        onRequestClose={() => {
          if (draftCancel.current) draftCancel.current();
          else if (!editorBack.current?.back()) closeDay();
        }}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
          <View
            style={[
              common.between,
              {
                paddingHorizontal: 23,
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderColor: colors.line,
              },
            ]}
          >
            {draftAction && state.status !== 'Not saved' && state.status !== 'Saving…' ? (
              <Text style={[common.small, { flexShrink: 1 }]}>
                Use {draftAction} to apply this form
              </Text>
            ) : (
              saveStatus
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close daily journal"
              onPress={closeDay}
              style={{ width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }}
            >
              <X size={22} color={colors.ink} />
            </Pressable>
          </View>
          {!!state.error && (
            <View style={{ paddingHorizontal: 16, paddingVertical: 8, gap: 4 }}>
              <Text accessibilityRole="alert" style={common.error}>
                {state.error}
              </Text>
              <Button quiet label="Retry saving" onPress={state.retry} />
            </View>
          )}
          <ScrollView
            ref={editorScroll}
            contentContainerStyle={{
              width: '100%',
              maxWidth: 760,
              alignSelf: 'center',
              padding: desktop ? 24 : 16,
              paddingBottom: 32,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <JournalEditorContext.Provider value={registerDraft}>
              {editor}
            </JournalEditorContext.Provider>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      {state.obscured && (
        <View
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: colors.background,
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <Brand />
          <LockKeyhole color={colors.plum} size={24} />
          <Text style={common.body}>Your journal is private.</Text>
        </View>
      )}
      {state.busy && (
        <View
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: colors.background,
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <BrandLoading label="Please wait…" />
        </View>
      )}
    </View>
  );
}

function AppShell() {
  const { colors, common, dark } = useTheme();
  const privacy = useScreenPrivacy();
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {privacy.ready ? (
          <CycleApp />
        ) : (
          <View
            style={{
              flex: 1,
              padding: 28,
              gap: 20,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {privacy.error ? (
              <>
                <Brand />
                <Text accessibilityRole="alert" style={common.error}>
                  Privacy setup could not finish. Try again before opening your journal.
                </Text>
                <Button label="Retry privacy setup" onPress={privacy.retry} />
              </>
            ) : (
              <BrandLoading label="Preparing your private journal…" />
            )}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <AppearanceProvider>
      <AppShell />
    </AppearanceProvider>
  );
}
