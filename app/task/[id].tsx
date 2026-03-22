import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { StatusBadge } from '../../components/StatusBadge';
import { getAllTasks, updateTask, deleteTask } from '../../db/operations';
import type { Task, TaskStatus, Priority } from '../../types';

const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
];

export default function TaskDetailScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => { loadTask(); }, [id]);

  const loadTask = async () => {
    const tasks = await getAllTasks();
    const found = tasks.find((t) => t.id === id) || null;
    setTask(found);
    if (found) {
      setEditTitle(found.title);
      setEditDescription(found.description || '');
      setEditDueDate(found.due_date || '');
      setEditPriority(found.priority);
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setHasChanges(false);
  };

  const handleSave = async () => {
    if (!task || !editTitle.trim()) return;
    await updateTask(task.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      due_date: editDueDate || null,
      priority: editPriority,
    });
    setIsEditing(false);
    setHasChanges(false);
    loadTask();
  };

  const handleCancelEdit = () => {
    if (task) {
      setEditTitle(task.title);
      setEditDescription(task.description || '');
      setEditDueDate(task.due_date || '');
      setEditPriority(task.priority);
    }
    setIsEditing(false);
    setHasChanges(false);
  };

  const handleStatusChange = async (status: TaskStatus) => {
    if (!task) return;
    await updateTask(task.id, { status });
    loadTask();
  };

  const handleDelete = () => {
    if (!task) return;
    Alert.alert('タスクを削除', 'このタスクを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: async () => { await deleteTask(task.id); router.back(); } },
    ]);
  };

  if (!task) {
    return <View style={styles.container}><Text style={styles.loading}>読み込み中...</Text></View>;
  }

  const priorityColor = { low: colors.teal, medium: colors.amber, high: colors.coral }[task.priority];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="always">
      {/* Edit/Save buttons */}
      <View style={styles.actionRow}>
        {isEditing ? (
          <>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelEdit}>
              <Text style={styles.cancelBtnText}>キャンセル</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>保存</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.editBtn} onPress={handleStartEdit}>
            <Text style={styles.editBtnText}>✎ 編集</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Title */}
      {isEditing ? (
        <TextInput
          style={styles.titleInput}
          value={editTitle}
          onChangeText={(v) => { setEditTitle(v); setHasChanges(true); }}
          placeholder="タスク名"
          placeholderTextColor={colors.textDim}
          autoFocus
        />
      ) : (
        <Text style={styles.title}>{task.title}</Text>
      )}

      {/* Meta: Status + Priority */}
      <View style={styles.metaRow}>
        <StatusBadge type="task" status={task.status} />
        {isEditing ? (
          <View style={styles.priorityPicker}>
            {PRIORITIES.map((p) => {
              const pColor = { low: colors.teal, medium: colors.amber, high: colors.coral }[p.value];
              return (
                <TouchableOpacity
                  key={p.value}
                  style={[styles.priorityOption, editPriority === p.value && { backgroundColor: pColor + '20', borderColor: pColor }]}
                  onPress={() => { setEditPriority(p.value); setHasChanges(true); }}
                >
                  <View style={[styles.priorityDot, { backgroundColor: pColor }]} />
                  <Text style={[styles.priorityOptionText, editPriority === p.value && { color: pColor }]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={[styles.priorityBadge, { backgroundColor: priorityColor + '1F' }]}>
            <Text style={[styles.priorityText, { color: priorityColor }]}>優先度: {PRIORITIES.find(p => p.value === task.priority)?.label}</Text>
          </View>
        )}
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>説明</Text>
        {isEditing ? (
          <TextInput
            style={[styles.input, styles.textArea]}
            value={editDescription}
            onChangeText={(v) => { setEditDescription(v); setHasChanges(true); }}
            placeholder="詳細を入力（任意）"
            placeholderTextColor={colors.textDim}
            multiline
          />
        ) : (
          <Text style={styles.description}>{task.description || '（なし）'}</Text>
        )}
      </View>

      {/* Due date */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>期日</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={editDueDate}
            onChangeText={(v) => { setEditDueDate(v); setHasChanges(true); }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textDim}
          />
        ) : (
          <Text style={styles.dueDate}>{task.due_date || '（未設定）'}</Text>
        )}
      </View>

      {/* Status change */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ステータス変更</Text>
        <View style={styles.statusRow}>
          {STATUS_ORDER.map((s) => (
            <TouchableOpacity key={s} style={[styles.statusBtn, task.status === s && styles.statusBtnActive]} onPress={() => handleStatusChange(s)}>
              <StatusBadge type="task" status={s} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteText}>タスクを削除</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl },
    loading: { color: colors.textMuted, fontSize: fs.lg, fontFamily: fonts.regular, textAlign: 'center', marginTop: spacing.xxl },
    // Action buttons
    actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.md },
    editBtn: { backgroundColor: colors.purpleBg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.purple + '40' },
    editBtnText: { color: colors.purple, fontSize: fs.sm, fontFamily: fonts.semibold },
    saveBtn: { backgroundColor: colors.purple, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.sm },
    saveBtnText: { color: '#FFFFFF', fontSize: fs.sm, fontFamily: fonts.semibold },
    cancelBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.borderLight },
    cancelBtnText: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium },
    // Title
    title: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.semibold, marginBottom: spacing.md },
    titleInput: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.semibold, marginBottom: spacing.md, backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.purple },
    // Meta
    metaRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg, flexWrap: 'wrap', alignItems: 'center' },
    priorityBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
    priorityText: { fontSize: fs.xs, fontFamily: fonts.semibold },
    priorityPicker: { flexDirection: 'row', gap: spacing.xs },
    priorityOption: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1, borderColor: 'transparent' },
    priorityDot: { width: 8, height: 8, borderRadius: 4 },
    priorityOptionText: { color: colors.textMuted, fontSize: fs.xs, fontFamily: fonts.medium },
    // Sections
    section: { marginBottom: spacing.lg },
    sectionLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.sm },
    description: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular, lineHeight: 24 },
    dueDate: { color: colors.textPrimary, fontSize: fs.lg, fontFamily: fonts.medium },
    input: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.purple, minHeight: 48 },
    textArea: { height: 100, textAlignVertical: 'top' },
    // Status
    statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    statusBtn: { padding: spacing.sm, borderRadius: radius.sm, borderWidth: 1, borderColor: 'transparent' },
    statusBtnActive: { borderColor: colors.purple, backgroundColor: colors.purpleBg },
    // Delete
    deleteBtn: { marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.coral + '40', alignItems: 'center' },
    deleteText: { color: colors.coral, fontSize: fs.md, fontFamily: fonts.semibold },
  });
