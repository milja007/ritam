import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  averageScore,
  dayEmber,
  isoWeek,
  isWeekOpenable,
  nowLine,
  PLAN_AHEAD_WEEKS,
  segmentColor,
  weekDates,
  weekDayAction,
  weekDaysLeft,
  weekNav,
  weekSegments,
  type SegmentLook,
} from '@/core/ember';
import { addDays } from '@/core/time/local-date';
import { radius, spacing } from '@/core/theme';
import { useWeekReport, WeekDiagnosisCard } from '@/features/diagnosis';
import { TomorrowPlan } from '@/features/evening';
import { GoalsCard } from '@/features/goals';
import { RulesCard } from '@/features/rules';
import { TasksCard } from '@/features/tasks';
import { useNow } from '@/features/today';
import { Ember } from '@/ui/ember';
import { Text } from '@/ui/text';
import { useAppTheme } from '@/ui/theme';

import { dayLong, dayNumber, weekdayLetter, weekRange } from './format';
import { PeriodNavRow, PeriodScreen, Pill } from './period-screen';
import { useEarliestScored } from './use-earliest-scored';
import { useEmberData } from './use-ember-data';

const COLUMN_HEIGHT = 300;
const MIN_SEGMENT = 6;
const HOUR_MARKS = ['06', '12', '18', '24'] as const;
const LEGEND: readonly { look: SegmentLook; key: 'legendDone' | 'legendMissed' | 'legendPlan' | 'legendFixed' }[] = [
  { look: 'done', key: 'legendDone' },
  { look: 'missed', key: 'legendMissed' },
  { look: 'plan', key: 'legendPlan' },
  { look: 'fixedPlan', key: 'legendFixed' },
];

/**
 * Tab Tjedan (smjer „Žar“): sedam stupaca dana s blokovima (odrađeno svijetli, neodrađeno je
 * ugašeno, plan je ocrtan), linija „sada“ kroz današnji stupac i žar svakog dana ispod.
 * Strelice listaju prošle tjedne (do tjedna najranijeg rezultata) i sljedeći tjedan (planiranje
 * unaprijed); „Ovaj tjedan“ vraća na tekući. Korak 25: tjedan je kalendar — dodir dana koji tek
 * dolazi otvara plan tog dana (fiksan, ali uvijek promjenjiv; ne mora se sve ispuniti), danas vodi
 * na Dan, prošli dani su samo za čitanje.
 */
export function WeekScreen() {
  const { t, i18n } = useTranslation();
  const { colors, scheme, flame } = useAppTheme();
  const now = useNow();
  // Ponedjeljak tjedna odabranog strelicom; `null` (ili neispravan) znači tekući tjedan.
  const [selected, setSelected] = useState<string | null>(null);
  // Dan koji se planira (otvoren dodirom stupca); `null` = zatvoreno.
  const [planning, setPlanning] = useState<string | null>(null);
  const shown =
    selected !== null && isWeekOpenable(selected, now.date, PLAN_AHEAD_WEEKS) ? selected : now.date;
  const dates = weekDates(shown);
  const from = dates[0] ?? now.date;
  const to = dates[6] ?? now.date;
  const state = useEmberData(now.eveningDate, { from, to });
  const language = i18n.language;
  const week = isoWeek(from);
  const nav = weekNav(shown, now.date, useEarliestScored(state), PLAN_AHEAD_WEEKS);
  const future = from > now.date;
  const daysLeft = weekDaysLeft(dates, now.date);
  // Dijagnoza se ponovno provjeri kad se podaci taba osvježe (fokus, novi upit, „Gotovo“).
  const report = useWeekReport(from, now.eveningDate, state.data);

  const previous = dates.map((date) => addDays(date, -7)).filter((date): date is string => date !== null);
  const average = state.data ? averageScore(dates, state.data.scores) : null;
  const before = state.data ? averageScore(previous, state.data.scores) : null;
  const diff = average !== null && before !== null ? average - before : null;
  const diffText = diff === null ? null : `${diff > 0 ? '+' : ''}${diff}`;
  const line = nowLine(now.minutes);
  const empty = state.data !== null && state.data.blocks.every((block) => block.kind === 'sleep');

  return (
    <PeriodScreen
      subtitle={weekRange(from, to, language)}
      title={t('ember.week.title', { week: week ?? '' })}
      status={state.status}
      onRetry={state.reload}
      nav={
        <PeriodNavRow
          nav={nav}
          onSelect={setSelected}
          onCurrent={() => setSelected(null)}
          labels={{
            previous: t('ember.nav.previousWeek'),
            next: t('ember.nav.nextWeek'),
            current: t('ember.week.backToThis'),
            currentHint: t('ember.week.backToThisHint'),
          }}
        />
      }
      pill={
        future ? (
          <Pill>
            <Text variant="caption" tone="accent" style={styles.strong}>
              {t('ember.week.nextWeek')}
            </Text>
          </Pill>
        ) : diffText !== null ? (
          <Pill label={t('ember.week.vsPreviousLabel', { diff: diffText })}>
            <Text variant="caption" tone={diff !== null && diff > 0 ? 'success' : 'textMuted'} style={styles.strong}>
              {t('ember.week.vsPrevious', { diff: diffText })}
            </Text>
          </Pill>
        ) : undefined
      }>
      {state.data ? (
        <>
          {daysLeft > 0 ? (
            <Text variant="caption" tone="textMuted">
              {nav.current && daysLeft < 7 ? `${t('ember.week.daysLeft', { count: daysLeft })} · ` : ''}
              {t('ember.week.planHint')}
            </Text>
          ) : null}
          <View style={styles.grid} accessibilityLabel={t('ember.week.columns')}>
            <View style={styles.hours} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              {HOUR_MARKS.map((mark) => (
                <Text key={mark} variant="caption" tone="textMuted" style={styles.hour}>
                  {mark}
                </Text>
              ))}
            </View>
            {dates.map((date) => {
              const ember = dayEmber(date, now.date, state.data.scores);
              const segments = weekSegments(state.data.blocks, date, now.date, now.minutes);
              const today = ember.kind === 'today';
              const day = dayLong(date, language);
              const label =
                ember.kind === 'today'
                  ? t('ember.week.dayToday', { day, count: segments.length })
                  : ember.kind === 'past' && ember.score !== null
                    ? t('ember.week.dayScored', { day, score: ember.score, count: segments.length })
                    : t('ember.week.dayPlain', { day, count: segments.length });
              const action = weekDayAction(date, now.date);
              return (
                <Pressable
                  key={date}
                  style={({ pressed }) => [styles.day, pressed && action !== 'past' ? styles.pressed : null]}
                  accessible
                  accessibilityLabel={label}
                  accessibilityRole={action === 'past' ? undefined : 'button'}
                  accessibilityHint={
                    action === 'plan'
                      ? t('ember.week.planDayHint')
                      : action === 'today'
                        ? t('ember.week.todayHint')
                        : undefined
                  }
                  disabled={action === 'past'}
                  onPress={() => {
                    if (action === 'plan') setPlanning(date);
                    else if (action === 'today') router.navigate('/');
                  }}>
                  <View style={styles.dayHead}>
                    <Text variant="caption" tone="textMuted">
                      {weekdayLetter(date, language)}
                    </Text>
                    <Text variant="bodyStrong" tone={today ? 'accent' : 'text'} style={styles.tabular}>
                      {dayNumber(date)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.column,
                      { backgroundColor: colors.surface, borderColor: today ? colors.accent : colors.border },
                    ]}>
                    {segments.map((segment) => {
                      const color = segmentColor(segment.look, scheme, flame);
                      return (
                        <View
                          key={segment.id}
                          style={[
                            styles.segment,
                            {
                              top: segment.top * COLUMN_HEIGHT,
                              height: Math.max(MIN_SEGMENT, segment.height * COLUMN_HEIGHT - 2),
                            },
                            color.fill !== null ? { backgroundColor: color.fill } : null,
                            color.border !== null ? { borderWidth: 1.5, borderColor: color.border } : null,
                          ]}
                        />
                      );
                    })}
                    {today && line !== null ? (
                      <View
                        style={[
                          styles.now,
                          {
                            top: line * COLUMN_HEIGHT - 1,
                            backgroundColor: colors.text,
                            boxShadow: `0 0 8px ${colors.accent}`,
                          },
                        ]}
                      />
                    ) : null}
                  </View>
                  <Ember
                    size={14}
                    today={today}
                    level={ember.kind === 'past' ? ember.level : 'unlit'}
                  />
                  <Text variant="caption" tone={today ? 'accent' : 'textMuted'} style={styles.score} numberOfLines={1}>
                    {today
                      ? t('ember.week.today')
                      : ember.kind === 'past' && ember.score !== null
                        ? String(ember.score)
                        : t('ember.week.noScore')}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.legend}>
            {LEGEND.map(({ look, key }) => {
              const color = segmentColor(look, scheme, flame);
              return (
                <View key={key} style={styles.legendItem}>
                  <View
                    style={[
                      styles.swatch,
                      color.fill !== null ? { backgroundColor: color.fill } : null,
                      color.border !== null ? { borderWidth: 1.5, borderColor: color.border } : null,
                    ]}
                  />
                  <Text variant="caption" tone="textMuted">
                    {t(`ember.week.${key}`)}
                  </Text>
                </View>
              );
            })}
          </View>

          {empty ? (
            <Text tone="textMuted">
              {t(future ? 'ember.week.emptyNext' : nav.current ? 'ember.week.empty' : 'ember.week.emptyPast')}
            </Text>
          ) : null}

          <GoalsCard period="week" periodStart={from} periodEnd={to} today={now.date} />

          <RulesCard period="week" periodStart={from} periodEnd={to} today={now.date} checkinDay={now.eveningDate} />

          <TasksCard
            weekStart={from}
            dates={dates}
            today={now.date}
            nowMinutes={now.minutes}
            blocks={state.data.blocks}
            onBlocksChanged={state.reload}
          />

          {future ? null : (
            <WeekDiagnosisCard report={report} rangeLabel={weekRange(from, to, language)} current={nav.current || dates.includes(now.eveningDate)} />
          )}
        </>
      ) : null}
      {planning !== null ? (
        <TomorrowPlan
          date={planning}
          variant={planning === addDays(now.date, 1) ? 'tomorrow' : 'day'}
          onSaved={state.reload}
          onClose={() => setPlanning(null)}
        />
      ) : null}
    </PeriodScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: spacing.xs },
  hours: { width: 20, height: COLUMN_HEIGHT, marginTop: 44 + spacing.xs, justifyContent: 'space-between' },
  hour: { fontSize: 10, lineHeight: 12, fontVariant: ['tabular-nums'] },
  day: { flex: 1, alignItems: 'center', gap: spacing.xs },
  dayHead: { height: 44, alignItems: 'center', justifyContent: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
  column: { width: '100%', height: COLUMN_HEIGHT, borderRadius: radius.md, borderWidth: 1 },
  segment: { position: 'absolute', left: 3, right: 3, borderRadius: 5 },
  now: { position: 'absolute', left: -3, right: -3, height: 2, borderRadius: 1 },
  score: { fontSize: 11, lineHeight: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  strong: { fontWeight: '600' },
  pressed: { opacity: 0.7 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 10, height: 10, borderRadius: 3 },
});
