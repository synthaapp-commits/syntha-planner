import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { TaskCard } from '../../components/TaskCard';
import { TaskForm } from '../../components/TaskForm';
import { getAllTasks, createTask, updateTask } from '../../db/operations';
import type { Task, TaskStatus } from '../../types';

const FILTERS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'todo', label: '未着手' },
  { value: 'in_progress', label: '作業中' },
  { value: 'review', label: '確認待ち' },
  { value: 'done', label: '完了' },
];

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: 'in_progress', in_progress: 'review', review: 'done', done: 'todo',
};

export default function TasksScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);

  const loadTasks = useCallback(async () => {
    try { setTasks(await getAllTasks()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadTasks(); }, [loadTasks]));

  const handleAddTask = async (taskData: any) => {
    await createTask({ ...taskData, category: 'task', parent_id: null });
    setShowForm(false);
    loadTasks();
  };

  const handleTaskPress = (task: Task) => {
    router.push(`/task/${task.id}`);
  };

  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);
  const activeCount = tasks.filter(t => t.status !== 'done').length;

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          アクティブ: <Text style={styles.summaryCount}>{activeCount}</Text> 件
        </Text>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterBtn, filter === f.value && styles.filterBtnActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredTasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {filter === 'all' ? 'タスクはありません' : `${FILTERS.find(f => f.value === filter)?.label}のタスクはありません`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TaskCard task={item} onPress={handleTaskPress} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setShowForm(true)} activeOpacity={0.8}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <TaskForm visible={showForm} onSubmit={handleAddTask} onClose={() => setShowForm(false)} />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    summary: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    summaryText: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.regular },
    summaryCount: { color: colors.purple, fontFamily: fonts.semibold, fontSize: fs.md },
    filterRow: { flexDirection: 'row', paddingHorizontal: spacing.md, marginBottom: spacing.md, gap: 6 },
    filterBtn: {
      paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill,
      borderWidth: 1, borderColor: colors.borderLight,
    },
    filterBtnActive: { backgroundColor: colors.purpleBg, borderColor: colors.purple },
    filterText: { color: colors.textDim, fontSize: fs.sm, fontFamily: fonts.medium },
    filterTextActive: { color: colors.purple },
    list: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.xxl },
    emptyText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.medium },
    fab: {
      position: 'absolute', right: spacing.lg, bottom: spacing.lg,
      width: 56, height: 56, borderRadius: 28,
      backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center',
      elevation: 8, shadowColor: colors.purple,
      shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
    },
    fabText: { color: '#FFFFFF', fontSize: 28, fontFamily: fonts.regular, marginTop: -2 },
  });
