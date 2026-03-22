import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { getAllEvents, updateEvent, deleteEvent, getTasksByParent, getChecklistByEvent, toggleChecklistItem, updateTask } from '../../db/operations';
import { SpectrumBar } from '../../components/SpectrumBar';
import type { SynthaEvent, EventStatus, Task, EventChecklistItem } from '../../types';

const STATUS_ORDER: EventStatus[] = ['planning', 'accepted', 'preparing', 'ready', 'done'];
const STATUS_LABELS: Record<EventStatus, string> = {
  planning: '企画中', accepted: '当選', preparing: '準備中', ready: '準備完了', done: '終了',
};
const CATEGORY_HEADERS: Record<'before' | 'day' | 'after', string> = {
  before: '事前準備', day: '当日持ち物', after: '事後処理',
};

function getStatusColor(status: EventStatus, colors: ThemeColors): string {
  switch (status) {
    case 'planning': return colors.textMuted;
    case 'accepted': return colors.purple;
    case 'preparing': return colors.blue;
    case 'ready': return colors.teal;
    case 'done': return colors.teal;
  }
}

export default function EventDetailScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [event, setEvent] = useState<SynthaEvent | null>(null);
  const [milestones, setMilestones] = useState<Task[]>([]);
  const [checklist, setChecklist] = useState<EventChecklistItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const loadData = useCallback(async () => {
    if (!id) return;
    const events = await getAllEvents();
    const found = events.find((e) => e.id === id) || null;
    setEvent(found);
    if (found) {
      setEditName(found.name);
      setEditDate(found.event_date);
      setEditNotes(found.notes || '');
      const tasks = await getTasksByParent(found.id);
      setMilestones(tasks);
      const items = await getChecklistByEvent(found.id);
      setChecklist(items);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSave = async () => {
    if (!event || !editName.trim() || !editDate.trim()) return;
    await updateEvent(event.id, {
      name: editName.trim(),
      event_date: editDate.trim(),
      notes: editNotes.trim(),
    });
    setIsEditing(false);
    loadData();
  };

  const handleCancelEdit = () => {
    if (event) {
      setEditName(event.name);
      setEditDate(event.event_date);
      setEditNotes(event.notes || '');
    }
    setIsEditing(false);
  };

  const handleStatusChange = async (status: EventStatus) => {
    if (!event) return;
    await updateEvent(event.id, { status });
    loadData();
  };

  const handleMilestoneToggle = async (task: Task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    await updateTask(task.id, { status: nextStatus });
    loadData();
  };

  const handleChecklistToggle = async (item: EventChecklistItem) => {
    await toggleChecklistItem(item.id, !item.checked);
    loadData();
  };

  const handleDelete = () => {
    if (!event) return;
    Alert.alert('イベントを削除', 'このイベントを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: async () => { await deleteEvent(event.id); router.back(); } },
    ]);
  };

  if (!event) {
    return <View style={styles.container}><Text style={styles.loading}>読み込み中...</Text></View>;
  }

  const completedMilestones = milestones.filter((t) => t.status === 'done').length;
  const totalMilestones = milestones.length;
  const progressRatio = totalMilestones > 0 ? completedMilestones / totalMilestones : 0;

  const checklistByCategory = (['before', 'day', 'after'] as const).map((cat) => ({
    category: cat, header: CATEGORY_HEADERS[cat],
    items: checklist.filter((item) => item.category === cat),
  })).filter((group) => group.items.length > 0);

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
          <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
            <Text style={styles.editBtnText}>✎ 編集</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Title */}
      {isEditing ? (
        <TextInput style={styles.titleInput} value={editName} onChangeText={setEditName} placeholder="イベント名" placeholderTextColor={colors.textDim} autoFocus />
      ) : (
        <Text style={styles.title}>{event.name}</Text>
      )}

      {/* Date */}
      {isEditing ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>開催日</Text>
          <TextInput style={styles.input} value={editDate} onChangeText={setEditDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.textDim} />
        </View>
      ) : (
        <Text style={styles.dateText}>{event.event_date}</Text>
      )}

      {/* Notes (edit mode) */}
      {isEditing && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>メモ</Text>
          <TextInput style={[styles.input, styles.textArea]} value={editNotes} onChangeText={setEditNotes} placeholder="メモ（任意）" placeholderTextColor={colors.textDim} multiline />
        </View>
      )}
      {!isEditing && event.notes ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>メモ</Text>
          <Text style={styles.notesText}>{event.notes}</Text>
        </View>
      ) : null}

      {/* Status change */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ステータス変更</Text>
        <View style={styles.statusRow}>
          {STATUS_ORDER.map((s) => {
            const color = getStatusColor(s, colors);
            const isActive = event.status === s;
            return (
              <TouchableOpacity key={s} style={[styles.statusBtn, { borderColor: isActive ? color : 'transparent', backgroundColor: isActive ? color + '1F' : 'transparent' }]} onPress={() => handleStatusChange(s)}>
                <Text style={[styles.statusBtnText, { color }]}>{STATUS_LABELS[s]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <SpectrumBar style={{ marginVertical: spacing.lg }} />

      {/* Milestones */}
      {totalMilestones > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>マイルストーン</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { flex: progressRatio }]} />
              {progressRatio < 1 && <View style={{ flex: 1 - progressRatio }} />}
            </View>
            <Text style={styles.progressText}>{completedMilestones} / {totalMilestones} 完了</Text>
          </View>
          {milestones.map((task) => {
            const isDone = task.status === 'done';
            return (
              <TouchableOpacity key={task.id} style={styles.milestoneItem} onPress={() => handleMilestoneToggle(task)}>
                <View style={[styles.milestoneBadge, isDone && styles.milestoneBadgeDone]}>
                  {isDone && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <View style={styles.milestoneInfo}>
                  <Text style={[styles.milestoneTitle, isDone && styles.milestoneTitleDone]}>{task.title}</Text>
                  {task.due_date && <Text style={styles.milestoneDue}>{task.due_date}</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {checklistByCategory.length > 0 && <SpectrumBar style={{ marginVertical: spacing.lg }} />}

      {/* Checklist */}
      {checklistByCategory.map((group) => (
        <View key={group.category} style={styles.section}>
          <Text style={styles.sectionLabel}>{group.header}</Text>
          {group.items.map((item) => (
            <TouchableOpacity key={item.id} style={styles.checklistItem} onPress={() => handleChecklistToggle(item)}>
              <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
                {item.checked && <Text style={styles.checkboxMark}>✓</Text>}
              </View>
              <Text style={[styles.checklistLabel, item.checked && styles.checklistLabelChecked]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteText}>イベントを削除</Text>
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
    title: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.semibold, marginBottom: spacing.sm },
    titleInput: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.semibold, marginBottom: spacing.sm, backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.purple },
    dateText: { color: colors.textMuted, fontSize: fs.lg, fontFamily: fonts.medium, marginBottom: spacing.lg },
    notesText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular, lineHeight: 24 },
    section: { marginBottom: spacing.lg },
    sectionLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.sm },
    input: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.purple, minHeight: 48 },
    textArea: { height: 100, textAlignVertical: 'top' },
    // Status
    statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    statusBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1 },
    statusBtnText: { fontSize: fs.sm, fontFamily: fonts.semibold },
    // Progress
    progressContainer: { marginBottom: spacing.md },
    progressBar: { height: 8, backgroundColor: colors.bgCard, borderRadius: radius.pill, flexDirection: 'row', overflow: 'hidden', marginBottom: spacing.xs },
    progressFill: { backgroundColor: colors.purple, borderRadius: radius.pill },
    progressText: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium },
    // Milestones
    milestoneItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
    milestoneBadge: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.textDim, alignItems: 'center', justifyContent: 'center' },
    milestoneBadgeDone: { borderColor: colors.teal, backgroundColor: colors.tealBg },
    checkMark: { color: colors.teal, fontSize: fs.xs, fontFamily: fonts.semibold },
    milestoneInfo: { flex: 1 },
    milestoneTitle: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium },
    milestoneTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
    milestoneDue: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular, marginTop: 2 },
    // Checklist
    checklistItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
    checkbox: { width: 22, height: 22, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.textDim, alignItems: 'center', justifyContent: 'center' },
    checkboxChecked: { borderColor: colors.purple, backgroundColor: colors.purpleBg },
    checkboxMark: { color: colors.purple, fontSize: fs.xs, fontFamily: fonts.semibold },
    checklistLabel: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, flex: 1 },
    checklistLabelChecked: { color: colors.textMuted, textDecorationLine: 'line-through' },
    // Delete
    deleteBtn: { marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.coral + '40', alignItems: 'center' },
    deleteText: { color: colors.coral, fontSize: fs.md, fontFamily: fonts.semibold },
  });
