import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { TaskForm } from '../TaskForm';
import { formatDate, getWeekDates, DAYS_JP } from '../../utils/calendar';
import type { Task } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TIME_LABEL_WIDTH = 0; // No time axis for weekly
const DAY_WIDTH = Math.floor(SCREEN_WIDTH / 7);

interface SpanBar {
  id: string;
  label: string;
  color: string;
  startCol: number; // 0-6
  endCol: number;   // 0-6 (inclusive)
  category: string;
  parentId: string | null;
}

interface Props {
  selectedDate: Date;
  tasks: Task[];
  allTasks: Task[];
  taskCountMap: Record<string, number>;
  tasksByDate?: Record<string, Task[]>;
  onSelectDate: (date: Date) => void;
  onAddTask: (taskData: any) => void;
  showForm: boolean;
  onShowForm: (show: boolean) => void;
}

function getTaskColor(task: Task, colors: ThemeColors): string {
  if (task.category === 'event') return colors.blue;
  if (task.category === 'commission') return colors.purple;
  if (task.priority === 'high') return colors.coral;
  if (task.priority === 'medium') return colors.amber;
  return colors.teal;
}

export function WeeklyView({
  selectedDate, tasks, allTasks, taskCountMap, tasksByDate, onSelectDate, onAddTask, showForm, onShowForm,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const today = new Date();
  const todayStr = formatDate(today);
  const weekDates = getWeekDates(selectedDate);
  const selectedDateStr = formatDate(selectedDate);
  const weekDateStrs = weekDates.map(d => formatDate(d));

  // Build spanning bars from all tasks visible in this week
  const spanBars = useMemo(() => {
    const bars: SpanBar[] = [];
    const parentGroups: Record<string, Task[]> = {};
    const standaloneTasks: Task[] = [];

    // Separate tasks into parent groups and standalone
    allTasks.forEach(t => {
      if (!t.due_date) return;
      const colIdx = weekDateStrs.indexOf(t.due_date);
      if (colIdx === -1) return; // Not in this week

      if (t.parent_id && (t.category === 'event' || t.category === 'commission')) {
        if (!parentGroups[t.parent_id]) parentGroups[t.parent_id] = [];
        parentGroups[t.parent_id].push(t);
      } else {
        standaloneTasks.push(t);
      }
    });

    // Create spanning bars for parent groups
    Object.entries(parentGroups).forEach(([parentId, tasks]) => {
      const cols = tasks.map(t => weekDateStrs.indexOf(t.due_date!)).filter(c => c >= 0).sort((a, b) => a - b);
      if (cols.length === 0) return;
      const startCol = cols[0];
      const endCol = cols[cols.length - 1];
      const firstTask = tasks[0];
      // Find a representative label
      const label = tasks.length > 1
        ? `${firstTask.title} 他${tasks.length - 1}件`
        : firstTask.title;
      bars.push({
        id: parentId,
        label,
        color: getTaskColor(firstTask, colors),
        startCol,
        endCol,
        category: firstTask.category,
        parentId,
      });
    });

    // Create single-day bars for standalone tasks
    standaloneTasks.forEach(t => {
      const col = weekDateStrs.indexOf(t.due_date!);
      if (col < 0) return;
      bars.push({
        id: t.id,
        label: t.title,
        color: getTaskColor(t, colors),
        startCol: col,
        endCol: col,
        category: t.category,
        parentId: t.parent_id,
      });
    });

    // Also check tasks outside this week that span INTO this week via parent groups
    const outsideParentGroups: Record<string, { tasks: Task[]; allDates: string[] }> = {};
    allTasks.forEach(t => {
      if (!t.due_date || !t.parent_id) return;
      if (t.category !== 'event' && t.category !== 'commission') return;
      if (parentGroups[t.parent_id]) return; // Already handled
      if (!outsideParentGroups[t.parent_id]) outsideParentGroups[t.parent_id] = { tasks: [], allDates: [] };
      outsideParentGroups[t.parent_id].tasks.push(t);
      outsideParentGroups[t.parent_id].allDates.push(t.due_date);
    });

    Object.entries(outsideParentGroups).forEach(([parentId, { tasks: pts, allDates }]) => {
      allDates.sort();
      const firstDate = allDates[0];
      const lastDate = allDates[allDates.length - 1];
      const weekStart = weekDateStrs[0];
      const weekEnd = weekDateStrs[6];
      // Check if the span overlaps with this week
      if (lastDate < weekStart || firstDate > weekEnd) return;
      const startCol = firstDate < weekStart ? 0 : weekDateStrs.indexOf(firstDate) >= 0 ? weekDateStrs.indexOf(firstDate) : 0;
      const endCol = lastDate > weekEnd ? 6 : weekDateStrs.indexOf(lastDate) >= 0 ? weekDateStrs.indexOf(lastDate) : 6;
      const firstTask = pts[0];
      bars.push({
        id: parentId + '-span',
        label: `${firstTask.title} (${pts.length}件)`,
        color: getTaskColor(firstTask, colors),
        startCol,
        endCol,
        category: firstTask.category,
        parentId,
      });
    });

    return bars;
  }, [allTasks, weekDateStrs, colors]);

  return (
    <View style={styles.container}>
      {/* Day header row */}
      <View style={styles.dayHeaderRow}>
        {weekDates.map((date, i) => {
          const dateStr = formatDate(date);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDateStr;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.dayHeaderCell, isSelected && styles.dayHeaderSelected]}
              onPress={() => onSelectDate(date)}
            >
              <Text style={[styles.dayName, i === 0 && { color: colors.coral }, i === 6 && { color: colors.blue }]}>
                {DAYS_JP[i]}
              </Text>
              <View style={[styles.dateCircle, isToday && styles.todayCircle]}>
                <Text style={[
                  styles.dateNum,
                  isToday && styles.todayNum,
                  isSelected && !isToday && styles.selectedNum,
                ]}>
                  {date.getDate()}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Task bars area */}
      <ScrollView style={styles.barsArea} showsVerticalScrollIndicator={false}>
        {spanBars.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>この週のタスクはありません</Text>
            <Text style={styles.emptySubtext}>＋ ボタンからタスクを追加</Text>
          </View>
        ) : (
          <View style={styles.barsContainer}>
            {spanBars.map((bar) => {
              const left = bar.startCol * DAY_WIDTH + 2;
              const width = (bar.endCol - bar.startCol + 1) * DAY_WIDTH - 4;
              const isSpanning = bar.startCol !== bar.endCol;
              return (
                <View
                  key={bar.id}
                  style={[
                    styles.taskBar,
                    {
                      marginLeft: left,
                      width,
                      backgroundColor: bar.color + '20',
                      borderLeftColor: bar.color,
                      borderLeftWidth: 3,
                    },
                  ]}
                >
                  <Text style={[styles.taskBarText, { color: bar.color }]} numberOfLines={1}>
                    {isSpanning ? '━ ' : ''}{bar.label}
                  </Text>
                  {isSpanning && (
                    <View style={[styles.spanIndicator, { backgroundColor: bar.color + '40' }]}>
                      <Text style={[styles.spanDays, { color: bar.color }]}>
                        {bar.endCol - bar.startCol + 1}日間
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Selected day detail */}
        <View style={styles.selectedDaySection}>
          <View style={styles.selectedDayHeader}>
            <Text style={styles.selectedDayTitle}>
              {formatDate(today) === selectedDateStr ? '今日' : `${selectedDate.getMonth() + 1}/${selectedDate.getDate()}`}
              のタスク ({tasks.length}件)
            </Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => onShowForm(true)}>
              <Text style={styles.addBtnText}>＋ 追加</Text>
            </TouchableOpacity>
          </View>
          {tasks.map(t => {
            const taskColor = getTaskColor(t, colors);
            return (
              <View key={t.id} style={styles.taskDetailCard}>
                <View style={[styles.taskDetailAccent, { backgroundColor: taskColor }]} />
                <View style={styles.taskDetailContent}>
                  <Text style={styles.taskDetailTitle} numberOfLines={1}>{t.title}</Text>
                  <View style={styles.taskDetailMeta}>
                    <View style={[styles.statusDot, { backgroundColor: taskColor }]} />
                    <Text style={styles.taskDetailStatus}>{t.status}</Text>
                    {t.category !== 'task' && (
                      <Text style={[styles.taskDetailCategory, { color: taskColor }]}>
                        {t.category === 'event' ? 'イベント' : '依頼'}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <TaskForm
        visible={showForm}
        initialDate={selectedDateStr}
        onSubmit={onAddTask}
        onClose={() => onShowForm(false)}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1 },
    dayHeaderRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.borderSubtle,
    },
    dayHeaderCell: {
      width: DAY_WIDTH,
      alignItems: 'center',
      paddingVertical: spacing.sm,
    },
    dayHeaderSelected: {
      backgroundColor: colors.purpleBg,
    },
    dayName: {
      color: colors.textDim,
      fontSize: fs.xs,
      fontFamily: fonts.medium,
      letterSpacing: 1,
    },
    dateCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    todayCircle: {
      backgroundColor: colors.purple,
    },
    dateNum: {
      color: colors.textPrimary,
      fontSize: fs.sm,
      fontFamily: fonts.medium,
    },
    todayNum: {
      color: '#FFFFFF',
      fontFamily: fonts.semibold,
    },
    selectedNum: {
      color: colors.purple,
      fontFamily: fonts.semibold,
    },
    barsArea: { flex: 1 },
    barsContainer: {
      paddingVertical: spacing.sm,
      minHeight: 100,
    },
    taskBar: {
      borderRadius: radius.sm,
      paddingVertical: 6,
      paddingHorizontal: 8,
      marginBottom: 3,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 32,
    },
    taskBarText: {
      fontSize: fs.xs,
      fontFamily: fonts.medium,
      flex: 1,
    },
    spanIndicator: {
      borderRadius: radius.sm,
      paddingHorizontal: 6,
      paddingVertical: 2,
      marginLeft: 4,
    },
    spanDays: {
      fontSize: 9,
      fontFamily: fonts.semibold,
    },
    empty: {
      paddingVertical: spacing.xl,
      alignItems: 'center',
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: fs.md,
      fontFamily: fonts.medium,
      marginBottom: spacing.xs,
    },
    emptySubtext: {
      color: colors.textDim,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
    },
    // Selected day detail
    selectedDaySection: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.borderSubtle,
    },
    selectedDayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    selectedDayTitle: {
      color: colors.textPrimary,
      fontSize: fs.md,
      fontFamily: fonts.semibold,
    },
    addBtn: {
      backgroundColor: colors.purpleBg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.purple + '40',
    },
    addBtnText: {
      color: colors.purple,
      fontSize: fs.sm,
      fontFamily: fonts.semibold,
    },
    taskDetailCard: {
      flexDirection: 'row',
      backgroundColor: colors.bgCard,
      borderRadius: radius.md,
      marginBottom: spacing.xs,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    taskDetailAccent: {
      width: 3,
    },
    taskDetailContent: {
      flex: 1,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    taskDetailTitle: {
      color: colors.textPrimary,
      fontSize: fs.sm,
      fontFamily: fonts.medium,
      marginBottom: 2,
    },
    taskDetailMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    statusDot: { width: 6, height: 6, borderRadius: 3 },
    taskDetailStatus: {
      color: colors.textDim,
      fontSize: fs.xs,
      fontFamily: fonts.regular,
    },
    taskDetailCategory: {
      fontSize: fs.xs,
      fontFamily: fonts.medium,
    },
  });
