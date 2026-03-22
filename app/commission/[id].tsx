import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { getAllCommissions, updateCommission, deleteCommission, getTasksByParent, updateTask } from '../../db/operations';
import { SpectrumBar } from '../../components/SpectrumBar';
import type { Commission, CommissionStatus, Task } from '../../types';

const STATUS_ORDER: CommissionStatus[] = ['received', 'in_progress', 'delivered', 'paid', 'declined'];
const STATUS_LABELS: Record<CommissionStatus, string> = {
  received: '受付', in_progress: '制作中', delivered: '納品済', paid: '完了', declined: '辞退',
};

function getStatusColor(status: CommissionStatus, colors: ThemeColors): string {
  switch (status) {
    case 'received': return colors.purple;
    case 'in_progress': return colors.blue;
    case 'delivered': return colors.teal;
    case 'paid': return colors.teal;
    case 'declined': return colors.textDim;
  }
}

export default function CommissionDetailScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [commission, setCommission] = useState<Commission | null>(null);
  const [milestones, setMilestones] = useState<Task[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editClient, setEditClient] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDeadline, setEditDeadline] = useState('');

  const loadData = useCallback(async () => {
    if (!id) return;
    const all = await getAllCommissions();
    const found = all.find((c) => c.id === id) || null;
    setCommission(found);
    if (found) {
      setEditClient(found.client_name);
      setEditDesc(found.description || '');
      setEditPrice(String(found.price || ''));
      setEditDeadline(found.deadline || '');
      const tasks = await getTasksByParent(found.id);
      setMilestones(tasks);
    }
  }, [id]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSave = async () => {
    if (!commission || !editClient.trim()) return;
    await updateCommission(commission.id, {
      client_name: editClient.trim(),
      description: editDesc.trim(),
      price: parseInt(editPrice, 10) || 0,
      deadline: editDeadline || null,
    });
    setIsEditing(false);
    loadData();
  };

  const handleCancelEdit = () => {
    if (commission) {
      setEditClient(commission.client_name);
      setEditDesc(commission.description || '');
      setEditPrice(String(commission.price || ''));
      setEditDeadline(commission.deadline || '');
    }
    setIsEditing(false);
  };

  const handleStatusChange = async (status: CommissionStatus) => {
    if (!commission) return;
    await updateCommission(commission.id, { status });
    loadData();
  };

  const handleMilestoneToggle = async (task: Task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    await updateTask(task.id, { status: nextStatus });
    loadData();
  };

  const handleDelete = () => {
    if (!commission) return;
    Alert.alert('依頼を削除', 'この依頼を削除しますか？（関連マイルストーンも削除されます）', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: async () => { await deleteCommission(commission.id); router.back(); } },
    ]);
  };

  if (!commission) {
    return <View style={styles.container}><Text style={styles.loading}>読み込み中...</Text></View>;
  }

  const statusColor = getStatusColor(commission.status, colors);
  const completedMilestones = milestones.filter((t) => t.status === 'done').length;
  const totalMilestones = milestones.length;
  const progressRatio = totalMilestones > 0 ? completedMilestones / totalMilestones : 0;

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

      {/* Client name */}
      {isEditing ? (
        <TextInput style={styles.titleInput} value={editClient} onChangeText={setEditClient} placeholder="クライアント名" placeholderTextColor={colors.textDim} autoFocus />
      ) : (
        <Text style={styles.title}>{commission.client_name}</Text>
      )}

      {/* Status badge */}
      <View style={[styles.currentStatus, { backgroundColor: statusColor + '20' }]}>
        <Text style={[styles.currentStatusText, { color: statusColor }]}>{STATUS_LABELS[commission.status]}</Text>
      </View>

      {/* Price & Deadline */}
      <View style={styles.infoRow}>
        {isEditing ? (
          <>
            <View style={styles.halfField}>
              <Text style={styles.sectionLabel}>金額 (¥)</Text>
              <TextInput style={styles.input} value={editPrice} onChangeText={setEditPrice} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textDim} />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.sectionLabel}>納期</Text>
              <TextInput style={styles.input} value={editDeadline} onChangeText={setEditDeadline} placeholder="YYYY-MM-DD" placeholderTextColor={colors.textDim} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>金額</Text>
              <Text style={[styles.infoValue, { color: colors.amber }]}>¥{(commission.price || 0).toLocaleString()}</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>納期</Text>
              <Text style={styles.infoValue}>{commission.deadline || '未設定'}</Text>
            </View>
          </>
        )}
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>依頼内容</Text>
        {isEditing ? (
          <TextInput style={[styles.input, styles.textArea]} value={editDesc} onChangeText={setEditDesc} placeholder="依頼の詳細" placeholderTextColor={colors.textDim} multiline />
        ) : (
          <Text style={styles.descText}>{commission.description || '（なし）'}</Text>
        )}
      </View>

      {/* Status change */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ステータス変更</Text>
        <View style={styles.statusRow}>
          {STATUS_ORDER.map((s) => {
            const sColor = getStatusColor(s, colors);
            const isActive = commission.status === s;
            return (
              <TouchableOpacity key={s} style={[styles.statusBtn, { borderColor: isActive ? sColor : 'transparent', backgroundColor: isActive ? sColor + '1F' : 'transparent' }]} onPress={() => handleStatusChange(s)}>
                <Text style={[styles.statusBtnText, { color: sColor }]}>{STATUS_LABELS[s]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Milestones */}
      {totalMilestones > 0 && (
        <>
          <SpectrumBar style={{ marginVertical: spacing.lg }} />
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
        </>
      )}

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteText}>依頼を削除</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl },
    loading: { color: colors.textMuted, fontSize: fs.lg, fontFamily: fonts.regular, textAlign: 'center', marginTop: spacing.xxl },
    // Actions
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
    currentStatus: { alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill, marginBottom: spacing.lg },
    currentStatusText: { fontSize: fs.sm, fontFamily: fonts.semibold },
    // Info
    infoRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
    halfField: { flex: 1 },
    infoCard: { flex: 1, backgroundColor: colors.bgCard, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.borderSubtle },
    infoLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 1, marginBottom: spacing.xs },
    infoValue: { color: colors.textPrimary, fontSize: fs.lg, fontFamily: fonts.semibold },
    // Section
    section: { marginBottom: spacing.lg },
    sectionLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.sm },
    descText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular, lineHeight: 24 },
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
    // Delete
    deleteBtn: { marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.coral + '40', alignItems: 'center' },
    deleteText: { color: colors.coral, fontSize: fs.md, fontFamily: fonts.semibold },
  });
