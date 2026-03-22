import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { TaskForm } from '../TaskForm';
import { formatDate, getMonthDates, DAYS_JP } from '../../utils/calendar';
import type { Task } from '../../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SpanBarRow {
  id: string;
  label: string;
  color: string;
  startIdx: number;
  endIdx: number;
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

export function MonthlyView({
  selectedDate, tasks, allTasks, taskCountMap, tasksByDate, onSelectDate, onAddTask, showForm, onShowForm,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const today = new Date();
  const monthDates = getMonthDates(selectedDate.getFullYear(), selectedDate.getMonth());
  const selectedDateStr = formatDate(selectedDate);
  const currentMonth = selectedDate.getMonth();
  const todayStr = formatDate(today);
  const monthDateStrs = monthDates.map(d => formatDate(d));
  const isToday = todayStr === selectedDateStr;

  const rowCount = Math.ceil(monthDates.length / 7);
  // Leave room for selected day tasks at bottom (~180px)
  const gridHeight = SCREEN_HEIGHT - 380;
  const cellHeight = Math.max(36, Math.floor(gridHeight / rowCount));
  const cellWidth = Math.floor(SCREEN_WIDTH / 7);

  // Build span bars for parent-grouped tasks
  const spanBars = useMemo(() => {
    const bars: SpanBarRow[] = [];
    const parentGroups: Record<string, Task[]> = {};

    allTasks.forEach(t => {
      if (!t.due_date) return;
      const idx = monthDateStrs.indexOf(t.due_date);
      if (idx === -1) return;
      if (t.parent_id && (t.category === 'event' || t.category === 'commission')) {
        if (!parentGroups[t.parent_id]) parentGroups[t.parent_id] = [];
        parentGroups[t.parent_id].push(t);
      }
    });

    Object.entries(parentGroups).forEach(([parentId, groupTasks]) => {
      const indices = groupTasks.map(t => monthDateStrs.indexOf(t.due_date!)).filter(i => i >= 0).sort((a, b) => a - b);
      if (indices.length === 0) return;
      const first = groupTasks.find(t => monthDateStrs.indexOf(t.due_date!) === indices[0])!;
      bars.push({
        id: parentId,
        label: first.title,
        color: getTaskColor(first, colors),
        startIdx: indices[0],
        endIdx: indices[indices.length - 1],
      });
    });

    return bars;
  }, [allTasks, monthDateStrs, colors]);

  const getSpanBarsForRow = (rowStart: number): { bar: SpanBarRow; colStart: number; colEnd: number }[] => {
    const rowEnd = rowStart + 6;
    return spanBars
      .filter(b => b.startIdx <= rowEnd && b.endIdx >= rowStart)
      .map(b => ({
        bar: b,
        colStart: Math.max(0, b.startIdx - rowStart),
        colEnd: Math.min(6, b.endIdx - rowStart),
      }));
  };

  // Selected day tasks
  const selectedDayTasks = tasks;

  return (
    <View style={styles.container}>
      {/* Day name header */}
      <View style={styles.dayNameRow}>
        {DAYS_JP.map((name, i) => (
          <View key={name} style={[styles.dayNameCell, { width: cellWidth }]}>
            <Text style={[
              styles.dayNameText,
              i === 0 && { color: colors.coral },
              i === 6 && { color: colors.blue },
            ]}>{name}</Text>
          </View>
        ))}
      </View>

      {/* Grid */}
      <View>
        {Array.from({ length: rowCount }).map((_, rowIdx) => {
          const rowStart = rowIdx * 7;
          const rowDates = monthDates.slice(rowStart, rowStart + 7);
          const rowBars = getSpanBarsForRow(rowStart);

          return (
            <View key={rowIdx}>
              <View style={styles.row}>
                {rowDates.map((date, colIdx) => {
                  const dateStr = formatDate(date);
                  const isSelected = dateStr === selectedDateStr;
                  const isTodayCell = dateStr === todayStr;
                  const isOutside = date.getMonth() !== currentMonth;
                  const count = taskCountMap[dateStr] || 0;

                  return (
                    <TouchableOpacity
                      key={rowStart + colIdx}
                      style={[styles.cell, { width: cellWidth, height: cellHeight }, isSelected && styles.cellSelected]}
                      onPress={() => onSelectDate(date)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.dateCircle, isTodayCell && styles.todayCircle]}>
                        <Text style={[
                          styles.dateText,
                          isOutside && styles.outsideText,
                          isTodayCell && styles.todayText,
                          isSelected && !isTodayCell && styles.selectedText,
                          colIdx === 0 && !isOutside && !isTodayCell && !isSelected && { color: colors.coral },
                          colIdx === 6 && !isOutside && !isTodayCell && !isSelected && { color: colors.blue },
                        ]}>{date.getDate()}</Text>
                      </View>
                      {count > 0 && !isOutside && (
                        <View style={styles.countBadge}>
                          <Text style={styles.countText}>{count}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
              {/* Span bars */}
              {rowBars.length > 0 && (
                <View style={styles.spanBarArea}>
                  {rowBars.slice(0, 2).map(({ bar, colStart, colEnd }) => {
                    const left = colStart * cellWidth + 2;
                    const width = (colEnd - colStart + 1) * cellWidth - 4;
                    return (
                      <View key={bar.id + '-' + rowIdx} style={[styles.spanBar, { marginLeft: left, width, backgroundColor: bar.color + '25', borderLeftColor: bar.color, borderLeftWidth: 2 }]}>
                        <Text style={[styles.spanBarText, { color: bar.color }]} numberOfLines={1}>{bar.label}</Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Selected day tasks */}
      <View style={styles.selectedSection}>
        <View style={styles.selectedHeader}>
          <Text style={styles.selectedTitle}>
            {isToday ? '今日のタスク' : `${selectedDate.getMonth() + 1}/${selectedDate.getDate()} のタスク`}
            {' '}({selectedDayTasks.length}件)
          </Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => onShowForm(true)}>
            <Text style={styles.addBtnText}>＋ 追加</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false} nestedScrollEnabled>
          {selectedDayTasks.length === 0 ? (
            <Text style={styles.emptyText}>タスクはありません</Text>
          ) : (
            selectedDayTasks.map(t => {
              const taskColor = getTaskColor(t, colors);
              return (
                <View key={t.id} style={styles.taskItem}>
                  <View style={[styles.taskDot, { backgroundColor: taskColor }]} />
                  <Text style={styles.taskTitle} numberOfLines={1}>{t.title}</Text>
                  <Text style={[styles.taskStatus, { color: taskColor }]}>{t.status}</Text>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>

      <TaskForm visible={showForm} initialDate={selectedDateStr} onSubmit={onAddTask} onClose={() => onShowForm(false)} />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1 },
    dayNameRow: { flexDirection: 'row', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
    dayNameCell: { alignItems: 'center', paddingVertical: 6 },
    dayNameText: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 2 },
    row: { flexDirection: 'row' },
    cell: { borderWidth: 0.5, borderColor: colors.borderSubtle, paddingTop: 3, alignItems: 'center' },
    cellSelected: { backgroundColor: colors.purpleBg, borderColor: colors.purple, borderWidth: 1 },
    dateCircle: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
    todayCircle: { backgroundColor: colors.purple },
    dateText: { color: colors.textPrimary, fontSize: fs.xs, fontFamily: fonts.regular },
    outsideText: { color: colors.textDim, opacity: 0.3 },
    todayText: { color: '#FFFFFF', fontFamily: fonts.semibold },
    selectedText: { color: colors.purple, fontFamily: fonts.semibold },
    countBadge: { marginTop: 1, backgroundColor: colors.purple + '30', borderRadius: 6, paddingHorizontal: 4, paddingVertical: 0 },
    countText: { color: colors.purple, fontSize: 8, fontFamily: fonts.semibold },
    spanBarArea: { paddingBottom: 1 },
    spanBar: { borderRadius: 2, paddingVertical: 1, paddingHorizontal: 3, marginBottom: 1, minHeight: 14, justifyContent: 'center' },
    spanBarText: { fontSize: 8, fontFamily: fonts.medium },
    // Selected day section
    selectedSection: { flex: 1, borderTopWidth: 1, borderTopColor: colors.borderSubtle, paddingTop: spacing.sm, paddingHorizontal: spacing.md },
    selectedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    selectedTitle: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.semibold },
    addBtn: { backgroundColor: colors.purpleBg, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.purple + '40' },
    addBtnText: { color: colors.purple, fontSize: fs.xs, fontFamily: fonts.semibold },
    taskList: { flex: 1 },
    emptyText: { color: colors.textDim, fontSize: fs.sm, fontFamily: fonts.regular, textAlign: 'center', paddingVertical: spacing.md },
    taskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: spacing.sm },
    taskDot: { width: 8, height: 8, borderRadius: 4 },
    taskTitle: { flex: 1, color: colors.textPrimary, fontSize: fs.sm, fontFamily: fonts.regular },
    taskStatus: { fontSize: fs.xs, fontFamily: fonts.medium },
  });
