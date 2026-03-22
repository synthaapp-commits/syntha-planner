import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { TaskCard } from '../TaskCard';
import { TaskForm } from '../TaskForm';
import { formatDate, DAYS_JP } from '../../utils/calendar';
import type { Task } from '../../types';

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6);

interface Props {
  selectedDate: Date;
  tasks: Task[];
  allTasks?: Task[];
  taskCountMap?: Record<string, number>;
  tasksByDate?: Record<string, Task[]>;
  onSelectDate?: (date: Date) => void;
  onAddTask: (taskData: any) => void;
  showForm: boolean;
  onShowForm: (show: boolean) => void;
}

export function DailyView({ selectedDate, tasks, onAddTask, showForm, onShowForm }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const today = new Date();
  const selectedDateStr = formatDate(selectedDate);
  const isToday = formatDate(today) === selectedDateStr;
  const dayName = DAYS_JP[selectedDate.getDay()];

  return (
    <View style={styles.container}>
      <View style={styles.dateHeader}>
        <Text style={styles.dateNumber}>{selectedDate.getDate()}</Text>
        <View>
          <Text style={styles.dateDayName}>{dayName}曜日</Text>
          <Text style={styles.dateMonth}>
            {selectedDate.getFullYear()}年{selectedDate.getMonth() + 1}月
          </Text>
        </View>
        {isToday && (
          <View style={styles.todayBadge}>
            <Text style={styles.todayText}>TODAY</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.taskSection}>
          <View style={styles.taskHeader}>
            <Text style={styles.taskHeaderText}>タスク ({tasks.length}件)</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => onShowForm(true)}>
              <Text style={styles.addBtnText}>＋ 追加</Text>
            </TouchableOpacity>
          </View>

          {tasks.length === 0 ? (
            <View style={styles.emptyTasks}>
              <Text style={styles.emptyText}>この日のタスクはありません</Text>
            </View>
          ) : (
            <View>
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.timelineSection}>
          <Text style={styles.timelineTitle}>タイムライン</Text>
          {HOURS.map((hour) => (
            <View key={hour} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{String(hour).padStart(2, '0')}:00</Text>
              <View style={styles.hourLine} />
            </View>
          ))}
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
    dateHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      gap: spacing.md,
    },
    dateNumber: {
      color: colors.purple,
      fontSize: fs.display,
      fontFamily: fonts.semibold,
    },
    dateDayName: {
      color: colors.textPrimary,
      fontSize: fs.lg,
      fontFamily: fonts.medium,
    },
    dateMonth: {
      color: colors.textDim,
      fontSize: fs.sm,
      fontFamily: fonts.regular,
      letterSpacing: 1,
      marginTop: 2,
    },
    todayBadge: {
      marginLeft: 'auto',
      backgroundColor: colors.purpleBg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.purple + '40',
    },
    todayText: {
      color: colors.purple,
      fontSize: fs.xs,
      fontFamily: fonts.semibold,
      letterSpacing: 2,
    },
    scrollContainer: { flex: 1 },
    taskSection: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
    },
    taskHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    taskHeaderText: {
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
    emptyTasks: {
      backgroundColor: colors.bgCard,
      borderRadius: radius.lg,
      padding: spacing.lg,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    },
    emptyText: {
      color: colors.textDim,
      fontSize: fs.md,
      fontFamily: fonts.regular,
    },
    timelineSection: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    timelineTitle: {
      color: colors.textDim,
      fontSize: fs.xs,
      fontFamily: fonts.medium,
      letterSpacing: 3,
      textTransform: 'uppercase',
      marginBottom: spacing.md,
    },
    hourRow: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 44,
    },
    hourLabel: {
      color: colors.textDim,
      fontSize: fs.sm,
      fontFamily: fonts.light,
      width: 48,
    },
    hourLine: {
      flex: 1,
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.03)',
    },
  });
