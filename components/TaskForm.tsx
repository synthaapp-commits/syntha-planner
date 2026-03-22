import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Modal, Platform, Switch } from 'react-native';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import type { Priority, TaskStatus } from '../types';

interface Props {
  visible: boolean;
  initialDate?: string;
  onSubmit: (task: { title: string; description: string; due_date: string | null; priority: Priority; status: TaskStatus }) => void;
  onClose: () => void;
}

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
];

export function TaskForm({ visible, initialDate, onSubmit, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(initialDate || '');
  const [priority, setPriority] = useState<Priority>('medium');
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);

  // Reset form when opened
  useEffect(() => {
    if (visible) {
      setTitle('');
      setDescription('');
      setDueDate(initialDate || '');
      setPriority('medium');
    }
  }, [visible, initialDate]);

  const priorityColors: Record<Priority, string> = {
    low: colors.teal,
    medium: colors.amber,
    high: colors.coral,
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    try {
      onSubmit({
        title: title.trim(),
        description: description.trim(),
        due_date: dueDate || null,
        priority,
        status: 'todo',
      });
    } catch (e) {
      console.error('Task submit error:', e);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>タスク追加</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.form} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>タイトル *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="タスク名を入力"
              placeholderTextColor={colors.textDim}
            />

            <Text style={styles.label}>説明</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="詳細を入力（任意）"
              placeholderTextColor={colors.textDim}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.label}>期日</Text>
            <TextInput
              style={styles.input}
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textDim}
            />

            {/* Priority dropdown */}
            <Text style={styles.label}>優先度</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowPriorityPicker(!showPriorityPicker)}
            >
              <View style={[styles.priorityDot, { backgroundColor: priorityColors[priority] }]} />
              <Text style={styles.dropdownText}>
                {PRIORITIES.find(p => p.value === priority)?.label}
              </Text>
              <Text style={styles.dropdownArrow}>{showPriorityPicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showPriorityPicker && (
              <View style={styles.pickerList}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[styles.pickerItem, priority === p.value && styles.pickerItemActive]}
                    onPress={() => { setPriority(p.value); setShowPriorityPicker(false); }}
                  >
                    <View style={[styles.priorityDot, { backgroundColor: priorityColors[p.value] }]} />
                    <Text style={[styles.pickerItemText, priority === p.value && { color: colors.textPrimary }]}>
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, !title.trim() && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!title.trim()}
            >
              <Text style={styles.submitText}>追加</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    container: { backgroundColor: colors.bgElevated, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '85%', paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
    headerTitle: { color: colors.textPrimary, fontSize: fs.xl, fontFamily: fonts.semibold },
    closeBtn: { color: colors.textMuted, fontSize: 20, padding: spacing.xs },
    form: { padding: spacing.lg },
    label: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium, letterSpacing: 1, marginBottom: spacing.sm, marginTop: spacing.md },
    input: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.borderSubtle },
    textArea: { height: 80, textAlignVertical: 'top' },
    // Dropdown
    dropdown: {
      backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md,
      borderWidth: 1, borderColor: colors.borderSubtle, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    },
    dropdownText: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, flex: 1 },
    dropdownArrow: { color: colors.textDim, fontSize: 10 },
    priorityDot: { width: 10, height: 10, borderRadius: 5 },
    pickerList: {
      backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderSubtle,
      marginTop: spacing.xs, overflow: 'hidden',
    },
    pickerItem: {
      flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.sm,
      borderBottomWidth: 1, borderBottomColor: colors.borderSubtle,
    },
    pickerItemActive: { backgroundColor: colors.purpleBg },
    pickerItemText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    submitBtn: { backgroundColor: colors.purple, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', marginTop: spacing.xl },
    submitBtnDisabled: { opacity: 0.4 },
    submitText: { color: '#FFFFFF', fontSize: fs.lg, fontFamily: fonts.semibold },
  });
