import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  CircleAlert,
} from 'lucide-react-native';
import { REPORT_SECTIONS, type DoctorReport } from '../domain/report';
import { SEXUAL_HEALTH_LABELS } from '../domain/sexualHealth';
import { formatDay } from '../domain/dates';
import { reportIssuePage, reportPreviewPage } from '../domain/reportReview';
import type { ReportTextCheck } from '../domain/reportText';
import { ScreenActionsContext } from './ScreenActionsContext';
import { ScreenHeading } from './ScreenHeading';
import { Button } from './components';
import { useTheme } from './theme';

const items = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;

export function DoctorReportReview({
  report,
  check,
  busy,
  error,
  message,
  onChoices,
  onExport,
  close,
}: {
  report: DoctorReport;
  check: ReportTextCheck;
  busy: boolean;
  error: string;
  message: string;
  onChoices: () => void;
  onExport: () => void;
  close: () => void;
}) {
  const { colors, common } = useTheme();
  const layout = useContext(ScreenActionsContext);
  const { width, fontScale } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(width);
  const wide = contentWidth / Math.max(1, fontScale) >= 820;
  const wasWide = useRef(wide);
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [pages, setPages] = useState<Record<number, number>>({});
  const [issueIndex, setIssueIndex] = useState(0);
  const [focus, setFocus] = useState<{
    section: number;
    block: number | null;
    revision: number;
  } | null>(null);
  const sectionRefs = useRef(new Map<number, View>());
  const sectionControls = useRef(new Map<number, View>());
  const blockRefs = useRef(new Map<string, View>());
  const scopeRef = useRef<View>(null);
  const errorRef = useRef<Text>(null);
  const issue = check.issues[Math.min(issueIndex, check.issues.length - 1)];
  const noRecords = report.sections.every((section) => !section.blocks.length);
  const excluded = [
    ...Object.values(REPORT_SECTIONS),
    ...Object.values(SEXUAL_HEALTH_LABELS),
  ].filter((label) => !report.included.includes(label));
  useEffect(() => {
    if (wasWide.current && !wide) setExpanded(true);
    wasWide.current = wide;
  }, [wide]);
  useEffect(() => {
    if (!error) return;
    const frame = requestAnimationFrame(() => {
      if (errorRef.current) layout?.scrollTo(errorRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [error, layout]);
  useEffect(() => {
    if (!focus) return;
    let cancelled = false;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        const target =
          focus.section === -1
            ? scopeRef.current
            : focus.block === null
              ? sectionRefs.current.get(focus.section)
              : blockRefs.current.get(`${focus.section}:${focus.block}`);
        if (target) layout?.scrollTo(target);
        const control =
          !wide && focus.block === null ? sectionControls.current.get(focus.section) : null;
        if (control) {
          if (Platform.OS === 'web')
            (control as unknown as HTMLElement).focus({ preventScroll: true });
          else
            void AccessibilityInfo.isScreenReaderEnabled().then(
              (enabled) => {
                if (enabled && !cancelled)
                  AccessibilityInfo.sendAccessibilityEvent(control, 'focus');
              },
              () => {},
            );
        }
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [focus, layout, wide]);

  const select = (section: number, page?: number, block: number | null = null) => {
    setSelected(section);
    setExpanded(true);
    if (page !== undefined) setPages((value) => ({ ...value, [section]: page }));
    setFocus((value) => ({ section, block, revision: (value?.revision ?? 0) + 1 }));
  };
  const jumpToIssue = () => {
    if (!issue) return;
    const target = reportIssuePage(report, issue.target);
    if (target) select(target.sectionIndex, target.page, target.blockIndex);
    else {
      setScopeOpen(true);
      setFocus((value) => ({ section: -1, block: null, revision: (value?.revision ?? 0) + 1 }));
    }
  };
  const actions = useMemo(
    () => (
      <View
        testID="report-export-bar"
        style={{
          backgroundColor: colors.paper,
          borderTopWidth: 1,
          borderColor: colors.line,
          paddingHorizontal: 20,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 1100,
            alignSelf: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 120, gap: 2 }}>
            <Text
              accessibilityLiveRegion="polite"
              style={[common.label, issue || error ? { color: colors.error } : null]}
            >
              {busy
                ? 'Preparing PDF…'
                : error
                  ? 'Export failed'
                  : check.issues.length
                    ? 'Resolve text to export'
                    : noRecords
                      ? 'No recorded items'
                      : 'Ready to export'}
            </Text>
            <Text style={common.small}>Readable PDF · not encrypted</Text>
          </View>
          <Button
            icon={FileText}
            label="Export PDF"
            busy={busy}
            disabled={!!check.warning}
            onPress={onExport}
          />
        </View>
      </View>
    ),
    [colors, common, busy, check, noRecords, onExport, !!issue, error],
  );
  useLayoutEffect(() => {
    layout?.setActions(actions);
    return () => layout?.setActions(null);
  }, [layout, actions]);

  const sectionBody = (index: number) => {
    const page = reportPreviewPage(report, index, pages[index]);
    if (!page) return null;
    return (
      <View style={{ gap: 16 }} testID={`report-section-body-${index}`}>
        <Text style={common.small}>{page.section.explanation}</Text>
        {!page.count && <Text style={common.body}>No selected records in this date range.</Text>}
        {page.blocks.map((block, offset) => {
          const blockIndex = page.start + offset;
          const affected = check.issues.filter(
            (item) =>
              item.target.kind === 'block' &&
              item.target.sectionIndex === index &&
              item.target.blockIndex === blockIndex,
          );
          const focused = focus?.section === index && focus.block === blockIndex;
          return (
            <View
              key={blockIndex}
              collapsable={false}
              ref={(node) => {
                const key = `${index}:${blockIndex}`;
                if (node) blockRefs.current.set(key, node);
                else blockRefs.current.delete(key);
              }}
              testID={`report-block-${index}-${blockIndex}`}
              style={{
                gap: 6,
                borderTopWidth: 1,
                borderColor: affected.length ? colors.error : colors.line,
                paddingTop: 12,
                ...(affected.length
                  ? {
                      backgroundColor: colors.accentSoft,
                      padding: 12,
                      borderWidth: 1,
                      borderRadius: 8,
                    }
                  : {}),
              }}
            >
              {!!affected.length && (
                <Text style={[common.label, { color: colors.error }]}>
                  Needs attention before PDF export
                </Text>
              )}
              <ScreenHeading
                autoFocus={focused}
                focusKey={focused ? focus.revision : undefined}
                style={common.label}
                accessibilityLabel={
                  affected.length
                    ? `${block.heading}. Needs attention before PDF export.`
                    : block.heading
                }
              >
                {block.heading}
              </ScreenHeading>
              {block.paragraphs.map((paragraph, p) => (
                <Text key={p} style={common.body}>
                  {paragraph}
                </Text>
              ))}
              {!!affected.length && (
                <Text style={common.small}>
                  Unsupported text: {affected.flatMap((item) => item.characters).join('; ')}.
                </Text>
              )}
            </View>
          );
        })}
        {page.pages > 1 && (
          <View style={{ gap: 10, borderTopWidth: 1, borderColor: colors.line, paddingTop: 16 }}>
            <Text accessibilityLiveRegion="polite" style={common.label}>
              {page.start + 1}–{page.end} of {items(page.count)}
            </Text>
            <View style={common.wrap}>
              <Button
                secondary
                label="Previous"
                accessibilityLabel={`Previous 20 items in ${page.section.title}`}
                disabled={page.page === 0}
                onPress={() => select(index, page.page - 1)}
              />
              <Button
                secondary
                label="Next"
                accessibilityLabel={`Next 20 items in ${page.section.title}`}
                disabled={page.page + 1 === page.pages}
                onPress={() => select(index, page.page + 1)}
              />
            </View>
            <Text style={common.small}>
              The PDF includes all {items(page.count)} in this section.
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View
      testID="doctor-report-review"
      style={{ gap: 20, maxWidth: 1100, width: '100%', alignSelf: 'center' }}
      onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
    >
      <View style={[common.readable, { gap: 12 }]}>
        <Button
          quiet
          icon={ArrowLeft}
          label="Back to Your data"
          onPress={close}
          style={{ alignSelf: 'flex-start' }}
        />
        <View style={[wide ? common.between : {}, { gap: 12 }]}>
          <View style={{ gap: 6, flexShrink: 1 }}>
            <ScreenHeading style={common.title}>Doctor summary</ScreenHeading>
            <Text style={common.body}>
              {formatDay(report.from, { day: 'numeric', month: 'short', year: 'numeric' })} –{' '}
              {formatDay(report.through, { day: 'numeric', month: 'short', year: 'numeric' })}
            </Text>
          </View>
          <Button secondary label="Change report choices" onPress={onChoices} />
        </View>
        <Text style={common.body}>Review the records you’ll share.</Text>
      </View>
      <View
        ref={scopeRef}
        collapsable={false}
        style={[
          common.readable,
          { gap: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Included & excluded"
          accessibilityState={{ expanded: scopeOpen }}
          aria-expanded={scopeOpen}
          onPress={() => setScopeOpen(!scopeOpen)}
          style={[common.between, { minHeight: 48 }]}
        >
          <View style={[common.row, { flex: 1 }]}>
            {scopeOpen ? (
              <ChevronDown size={16} color={colors.plum} />
            ) : (
              <ChevronRight size={16} color={colors.plum} />
            )}
            <Text style={[common.label, { flexShrink: 1 }]}>Included & excluded</Text>
          </View>
          <Text style={common.small}>
            {report.sections.length} {report.sections.length === 1 ? 'section' : 'sections'}
          </Text>
        </Pressable>
        {scopeOpen && (
          <View style={{ gap: 10 }}>
            <ScreenHeading
              autoFocus={focus?.section === -1}
              focusKey={focus?.revision}
              style={common.label}
            >
              Report details
            </ScreenHeading>
            <Text style={common.body}>Included: {report.included.join('; ')}.</Text>
            <Text style={common.body}>
              Excluded: {[...excluded, 'Attachment contents'].join('; ')}.
            </Text>
            <Text style={common.small}>
              Names, custom labels and selected notes can contain sensitive information. Collapsing
              a section only changes this preview.
            </Text>
            <Text style={common.small}>
              {report.sample
                ? 'Fictional sample data — not a patient record.'
                : 'Patient-entered records for discussion. No diagnosis, predictions or medication recommendations are included.'}{' '}
              Prepared {report.generatedOn}.
            </Text>
          </View>
        )}
      </View>
      {issue && (
        <View
          style={[common.card, { gap: 12, borderColor: colors.error }]}
          testID="report-text-warning"
        >
          <View style={common.row}>
            <CircleAlert color={colors.error} size={20} />
            <Text style={[common.label, { flex: 1 }]}>
              {check.issues.length === 1
                ? 'One text field needs attention'
                : `${check.issues.length} text fields need attention`}
            </Text>
          </View>
          <Text accessibilityRole="alert" style={common.error}>
            The PDF cannot display this text.
            {check.issues.length > 1 ? ` Issue ${issueIndex + 1} of ${check.issues.length}.` : ''}
            {'\n'}
            {issue.description}
          </Text>
          <View style={common.wrap}>
            <Button secondary label="View affected text" onPress={jumpToIssue} />
            {check.issues.length > 1 && (
              <>
                <Button
                  quiet
                  label="Previous issue"
                  disabled={!issueIndex}
                  onPress={() => setIssueIndex((value) => value - 1)}
                />
                <Button
                  quiet
                  label="Next issue"
                  disabled={issueIndex + 1 >= check.issues.length}
                  onPress={() => setIssueIndex((value) => value + 1)}
                />
              </>
            )}
          </View>
          <Text style={common.small}>
            Change report choices to exclude this content, or return to your journal to edit it. CSV
            preserves the original text.
          </Text>
        </View>
      )}
      {noRecords && (
        <View style={[common.card, { gap: 8 }]}>
          <Text accessibilityRole="header" style={common.label}>
            No records in this selection
          </Text>
          <Text style={common.body}>
            Choose another range or set of sections. You can also export a summary showing that no
            records were selected.
          </Text>
        </View>
      )}
      {!!error && (
        <Text ref={errorRef} accessibilityRole="alert" style={[common.error, common.readable]}>
          {error}
        </Text>
      )}
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={[common.body, common.readable]}>
          {message}
        </Text>
      )}
      <Text style={[common.small, common.readable]}>
        Collapsed sections are still included in your PDF. Counts refer to report items, including
        summary blocks.
      </Text>
      <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'flex-start', gap: 24 }}>
        {wide && (
          <View
            style={[
              common.card,
              { width: 245, gap: 6, padding: 8 },
              Platform.OS === 'web'
                ? ({ position: 'sticky', top: 12 } as unknown as ViewStyle)
                : null,
            ]}
            testID="report-section-index"
          >
            <Text style={[common.label, { padding: 8 }]}>In this report</Text>
            {report.sections.map((section, index) => (
              <Pressable
                key={index}
                accessibilityRole="button"
                accessibilityLabel={`Review ${section.title}, ${items(section.blocks.length)}`}
                accessibilityState={{ selected: selected === index }}
                aria-pressed={selected === index}
                onPress={() => select(index)}
                style={[
                  common.between,
                  {
                    minHeight: 48,
                    padding: 10,
                    borderRadius: 8,
                    backgroundColor: selected === index ? colors.accentSoft : colors.paper,
                  },
                ]}
              >
                <Text
                  style={[
                    common.small,
                    {
                      flex: 1,
                      color: selected === index ? colors.plumDark : colors.muted,
                      fontWeight: selected === index ? '700' : '400',
                    },
                  ]}
                >
                  {section.title}
                </Text>
                <Text style={common.small}>{section.blocks.length}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View
          style={{
            width: wide ? undefined : '100%',
            flex: wide ? 1 : undefined,
            minWidth: 0,
            gap: 12,
          }}
        >
          {report.sections.map((section, index) => {
            const open = selected === index && (wide || expanded);
            if (wide && !open) return null;
            return (
              <View
                key={index}
                ref={(node) => {
                  if (node) sectionRefs.current.set(index, node);
                  else sectionRefs.current.delete(index);
                }}
                collapsable={false}
                style={[common.card, { gap: open ? 16 : 0 }]}
                testID={`report-section-${index}`}
              >
                {wide ? (
                  <View style={{ gap: 4 }}>
                    <ScreenHeading
                      autoFocus={focus?.section === index && focus.block === null}
                      focusKey={focus?.revision}
                      style={common.heading}
                    >
                      {section.title}
                    </ScreenHeading>
                    <Text style={common.small}>{items(section.blocks.length)}</Text>
                  </View>
                ) : (
                  <Pressable
                    ref={(node) => {
                      if (node) sectionControls.current.set(index, node);
                      else sectionControls.current.delete(index);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Review ${section.title}, ${items(section.blocks.length)}`}
                    accessibilityState={{ expanded: open }}
                    aria-expanded={open}
                    onPress={() => {
                      if (open) setExpanded(false);
                      else select(index);
                    }}
                    style={[common.row, { minHeight: 48 }]}
                  >
                    <View
                      style={{ padding: 8, borderRadius: 10, backgroundColor: colors.accentSoft }}
                    >
                      <FileText color={colors.plum} size={18} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={common.label}>{section.title}</Text>
                      <Text style={common.small}>
                        {section.blocks.length
                          ? items(section.blocks.length)
                          : 'No records in this range'}
                      </Text>
                    </View>
                    {open ? (
                      <ChevronUp size={18} color={colors.plum} />
                    ) : (
                      <ChevronDown size={18} color={colors.plum} />
                    )}
                  </Pressable>
                )}
                {open && sectionBody(index)}
              </View>
            );
          })}
        </View>
      </View>
      {!layout && actions}
    </View>
  );
}
