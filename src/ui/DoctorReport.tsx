import { ScreenHeading } from './ScreenHeading';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Keyboard, Switch, Text, View } from 'react-native';
import { ArrowLeft, FileText } from 'lucide-react-native';
import type { Journal } from '../domain/journal';
import { toDay } from '../domain/dates';
import {
  createDoctorReport,
  defaultReportOptions,
  REPORT_SECTIONS,
  type DoctorReport as ReportSnapshot,
  type ReportOptions,
  type ReportSectionKey,
} from '../domain/report';
import { SEXUAL_HEALTH_FIELDS, SEXUAL_HEALTH_LABELS } from '../domain/sexualHealth';
import { exportDoctorReport } from '../data/reportExport';
import { checkReportText } from '../domain/reportText';
import { DoctorReportReview } from './DoctorReportReview';
import { ScreenActionsContext } from './ScreenActionsContext';
import { MedicationField } from './MedicationForm';
import { Button } from './components';
import { useTheme } from './theme';

export function DoctorReport({
  journal,
  demo,
  close,
  onViewChange,
}: {
  journal: Journal;
  demo: boolean;
  close: () => void;
  onViewChange: () => void;
}) {
  const { colors, common } = useTheme();
  const [options, setOptions] = useState<ReportOptions>(() =>
    defaultReportOptions(toDay(new Date())),
  );
  const [report, setReport] = useState<ReportSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const check = useMemo(() => (report ? checkReportText(report) : null), [report]);
  const layout = useContext(ScreenActionsContext);
  const generation = useRef(0);
  const active = useRef(true);
  const visible = layout?.isActive() ?? true;
  useEffect(() => {
    if (!visible) {
      generation.current++;
      setBusy(false);
    }
  }, [visible]);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      generation.current++;
    };
  }, []);
  const preview = () => {
    setError('');
    setMessage('');
    try {
      const snapshot = createDoctorReport(journal, options, toDay(new Date()), demo);
      Keyboard.dismiss();
      setReport(snapshot);
      onViewChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to prepare this report.');
    }
  };
  const changeChoices = useCallback(() => {
    generation.current++;
    setBusy(false);
    setReport(null);
    setMessage('');
    setError('');
    onViewChange();
  }, [onViewChange]);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (report) changeChoices();
      else close();
      return true;
    });
    return () => subscription.remove();
  }, [report, changeChoices, close]);
  const download = useCallback(async () => {
    if (!report || busy || check?.warning) return;
    const request = ++generation.current;
    const current = () => active.current && request === generation.current;
    const allowed = () => current() && (layout?.isActive() ?? true);
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await exportDoctorReport(report, allowed);
      if (allowed())
        setMessage(
          'PDF export opened. Check your downloads or the destination you selected. Cancelling sharing does not save a copy there.',
        );
    } catch (err) {
      if (allowed())
        setError(
          err instanceof Error ? err.message : 'The PDF could not be created. Please try again.',
        );
    } finally {
      if (current()) setBusy(false);
    }
  }, [report, busy, check, layout]);
  const feedback = (
    <>
      {!!error && (
        <Text accessibilityRole="alert" style={[common.error, common.readable]}>
          {error}
        </Text>
      )}
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={[common.body, common.readable]}>
          {message}
        </Text>
      )}
    </>
  );
  if (report && check)
    return (
      <DoctorReportReview
        report={report}
        check={check}
        busy={busy}
        error={error}
        message={message}
        onChoices={changeChoices}
        onExport={download}
        close={close}
      />
    );
  return (
    <View style={{ gap: 20, maxWidth: 850, width: '100%', alignSelf: 'center' }}>
      <Button secondary icon={ArrowLeft} label="Back to Your data" onPress={close} />
      <View style={[common.card, { gap: 14 }]}>
        <ScreenHeading style={common.heading}>A clearer picture for your visit.</ScreenHeading>
        <Text style={common.body}>
          Choose a date range and the records you want to include. You’ll review a preview before
          exporting a PDF. These choices apply only to this report.
        </Text>
        <MedicationField
          label="Report start date"
          value={options.from}
          change={(from) => setOptions({ ...options, from })}
          maxLength={10}
          hint="YYYY-MM-DD"
        />
        <MedicationField
          label="Report end date"
          value={options.through}
          change={(through) => setOptions({ ...options, through })}
          maxLength={10}
          hint="Up to 366 days, ending today or earlier."
        />
      </View>
      <View style={[common.card, { gap: 16 }]}>
        <Text accessibilityRole="header" style={common.heading}>
          Include in this report
        </Text>
        {(Object.keys(REPORT_SECTIONS) as ReportSectionKey[]).map((key) => (
          <View key={key} style={common.between}>
            <Text style={[common.label, { flex: 1 }]}>{REPORT_SECTIONS[key]}</Text>
            <Switch
              accessibilityLabel={`Include ${REPORT_SECTIONS[key]} in PDF`}
              value={options.sections[key]}
              onValueChange={(include) =>
                setOptions({ ...options, sections: { ...options.sections, [key]: include } })
              }
              trackColor={{ false: colors.line, true: colors.plum }}
              thumbColor={colors.switchThumb}
            />
          </View>
        ))}
        <Text style={common.small}>
          Notes start off. Observation context, medical details and medication notes need both Notes
          and their corresponding section. Other free-text labels, names, and product descriptions
          can still contain sensitive details. Mood & mind uses that category’s labels; custom
          labels are in Symptoms.
        </Text>
      </View>
      <View style={[common.card, { gap: 16 }]}>
        <Text accessibilityRole="header" style={common.heading}>
          Optional sexual-health details
        </Text>
        <Text style={common.body}>
          Each field starts off for every new report. Excluded fields and dates containing only
          excluded information do not appear. Symptom labels and any selected notes are not
          automatically redacted.
        </Text>
        {SEXUAL_HEALTH_FIELDS.map((key) => (
          <View key={key} style={common.between}>
            <Text style={[common.label, { flex: 1 }]}>{SEXUAL_HEALTH_LABELS[key]}</Text>
            <Switch
              accessibilityLabel={`Include ${SEXUAL_HEALTH_LABELS[key]} in PDF`}
              value={options.sexualHealth[key]}
              onValueChange={(include) =>
                setOptions({
                  ...options,
                  sexualHealth: { ...options.sexualHealth, [key]: include },
                })
              }
              trackColor={{ false: colors.line, true: colors.plum }}
              thumbColor={colors.switchThumb}
            />
          </View>
        ))}
      </View>
      <Text style={common.small}>
        Reports use recorded data only. Medical records include dated records in this range plus
        undated history; attachment contents are excluded. No clinical interpretation or suggested
        questions are generated. The preview identifies text the PDF cannot display, including
        unsupported scripts or emoji sequences. CSV preserves the original text.
      </Text>
      {feedback}
      <Button label="Preview doctor summary" icon={FileText} onPress={preview} />
    </View>
  );
}
