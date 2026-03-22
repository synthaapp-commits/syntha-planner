import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Modal, Platform, Switch, Dimensions } from 'react-native';
import { useTheme, useThemedStyles } from '../contexts/ThemeContext';
import type { ThemeColors } from '../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../constants/colors';
import { COMMISSION_TEMPLATES } from '../db/commission-templates';
import type { CommissionStatus, CommissionTemplateType, MilestoneTemplate } from '../types';

interface Props {
  visible: boolean;
  onSubmit: (commission: {
    client_name: string;
    description: string;
    price: number;
    deadline: string | null;
    status: CommissionStatus;
    template_type: CommissionTemplateType;
    metadata: Record<string, any>;
    isDetailMode: boolean;
    editedMilestones: MilestoneTemplate[];
  }) => void;
  onClose: () => void;
}

export function CommissionForm({ visible, onSubmit, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [templateType, setTemplateType] = useState<CommissionTemplateType>('illustration');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isDetailMode, setIsDetailMode] = useState(false);
  const [milestones, setMilestones] = useState<MilestoneTemplate[]>([]);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const milestonesInitialized = useRef(false);

  const selectedTemplate = COMMISSION_TEMPLATES.find(t => t.type === templateType);

  // Initialize milestones from template
  useEffect(() => {
    if (!visible || !selectedTemplate) return;
    if (!milestonesInitialized.current) {
      const filtered = selectedTemplate.milestones.filter(m => isDetailMode || m.is_simple);
      setMilestones([...filtered]);
      milestonesInitialized.current = true;
    }
  }, [templateType, visible]);

  // When detail mode toggles, merge without losing edits
  useEffect(() => {
    if (!visible || !milestonesInitialized.current || !selectedTemplate) return;
    if (isDetailMode) {
      const detailOnly = selectedTemplate.milestones.filter(m => !m.is_simple);
      const existingLabels = new Set(milestones.map(m => m.label));
      const newItems = detailOnly.filter(m => !existingLabels.has(m.label));
      if (newItems.length > 0) {
        setMilestones(prev => [...prev, ...newItems]);
      }
    } else {
      setMilestones(prev => prev.filter(m => m.is_simple));
    }
  }, [isDetailMode]);

  useEffect(() => {
    if (visible) {
      setClientName(''); setDescription(''); setPrice(''); setDeadline('');
      setTemplateType('illustration'); setIsDetailMode(false);
      milestonesInitialized.current = false;
    }
  }, [visible]);

  const handleMilestoneEdit = (index: number, field: 'label' | 'offset_days', value: string) => {
    setMilestones(prev => {
      const updated = [...prev];
      if (field === 'offset_days') {
        const parsed = value === '' || value === '-' ? value : parseInt(value);
        updated[index] = { ...updated[index], offset_days: typeof parsed === 'number' && !isNaN(parsed) ? parsed : 0 };
      } else {
        updated[index] = { ...updated[index], label: value };
      }
      return updated;
    });
  };

  const handleRemoveMilestone = (index: number) => {
    setMilestones(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddMilestone = () => {
    setMilestones(prev => [...prev, { label: '', offset_days: -7, priority: 'medium', is_simple: true }]);
    setTimeout(() => setEditingIndex(milestones.length), 100);
  };

  const cyclePriority = (index: number) => {
    const order: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
    setMilestones(prev => {
      const updated = [...prev];
      const currentIdx = order.indexOf(updated[index].priority);
      updated[index] = { ...updated[index], priority: order[(currentIdx + 1) % 3] };
      return updated;
    });
  };

  const priorityColors: Record<string, string> = {
    low: colors.teal, medium: colors.amber, high: colors.coral,
  };
  const priorityLabels: Record<string, string> = {
    low: '低', medium: '中', high: '高',
  };

  const handleSubmit = () => {
    if (!clientName.trim()) return;
    onSubmit({
      client_name: clientName.trim(),
      description: description.trim(),
      price: parseInt(price, 10) || 0,
      deadline: deadline || null,
      status: 'received',
      template_type: templateType,
      metadata: selectedTemplate?.defaultMetadata || {},
      isDetailMode,
      editedMilestones: milestones.filter(m => m.label.trim()),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>依頼追加</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.form}
            keyboardShouldPersistTaps="always"
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
          >
            {/* Template dropdown */}
            <Text style={styles.label}>テンプレート</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setShowTemplatePicker(!showTemplatePicker)}>
              <Text style={styles.dropdownIcon}>{selectedTemplate?.icon}</Text>
              <Text style={styles.dropdownText}>{selectedTemplate?.label}</Text>
              <Text style={styles.dropdownArrow}>{showTemplatePicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showTemplatePicker && (
              <View style={styles.pickerList}>
                {COMMISSION_TEMPLATES.map((t) => (
                  <TouchableOpacity key={t.type} style={[styles.pickerItem, templateType === t.type && styles.pickerItemActive]}
                    onPress={() => {
                      setTemplateType(t.type);
                      setShowTemplatePicker(false);
                      milestonesInitialized.current = false;
                    }}>
                    <Text style={styles.pickerIcon}>{t.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pickerItemText, templateType === t.type && { color: colors.textPrimary }]}>{t.label}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.label}>クライアント名 *</Text>
            <TextInput style={styles.input} value={clientName} onChangeText={setClientName} placeholder="依頼主の名前" placeholderTextColor={colors.textDim} />

            <Text style={styles.label}>依頼内容</Text>
            <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder="依頼の詳細（任意）" placeholderTextColor={colors.textDim} multiline numberOfLines={3} />

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>金額 (¥)</Text>
                <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="0" placeholderTextColor={colors.textDim} keyboardType="numeric" />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>納期</Text>
                <TextInput style={styles.input} value={deadline} onChangeText={setDeadline} placeholder="YYYY-MM-DD" placeholderTextColor={colors.textDim} />
              </View>
            </View>

            {/* Detail mode toggle */}
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.toggleLabel}>詳細マイルストーン</Text>
                <Text style={styles.toggleDesc}>{isDetailMode ? '全項目表示中' : '主要項目のみ'}</Text>
              </View>
              <Switch
                value={isDetailMode}
                onValueChange={setIsDetailMode}
                trackColor={{ false: colors.borderLight, true: colors.purple + '60' }}
                thumbColor={isDetailMode ? colors.purple : colors.textDim}
              />
            </View>

            {/* Editable milestones */}
            <Text style={styles.label}>マイルストーン ({milestones.length}件)</Text>
            <Text style={styles.hintText}>タップして編集 • 優先度ドットをタップで切替</Text>

            {milestones.map((m, i) => (
              <View key={`ms-${i}-${m.label}`} style={styles.milestoneCard}>
                <TouchableOpacity
                  onPress={() => cyclePriority(i)}
                  style={styles.priorityBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <View style={[styles.priorityDot, { backgroundColor: priorityColors[m.priority] }]} />
                  <Text style={[styles.priorityText, { color: priorityColors[m.priority] }]}>
                    {priorityLabels[m.priority]}
                  </Text>
                </TouchableOpacity>

                <View style={styles.milestoneFields}>
                  <View style={styles.offsetRow}>
                    <TextInput
                      style={styles.milestoneOffsetInput}
                      value={String(m.offset_days)}
                      onChangeText={(v) => handleMilestoneEdit(i, 'offset_days', v)}
                      keyboardType="numeric"
                      selectTextOnFocus
                    />
                    <Text style={styles.offsetLabel}>日前</Text>
                  </View>
                  <TextInput
                    style={styles.milestoneLabelInput}
                    value={m.label}
                    onChangeText={(v) => handleMilestoneEdit(i, 'label', v)}
                    placeholder="マイルストーン名"
                    placeholderTextColor={colors.textDim}
                    autoFocus={editingIndex === i}
                  />
                </View>

                <TouchableOpacity
                  onPress={() => handleRemoveMilestone(i)}
                  style={styles.removeBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={styles.addMilestoneBtn} onPress={handleAddMilestone}>
              <Text style={styles.addMilestoneBtnText}>＋ マイルストーン追加</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.submitBtn, !clientName.trim() && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={!clientName.trim()}>
              <Text style={styles.submitText}>追加</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    container: { backgroundColor: colors.bgElevated, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '92%', paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
    headerTitle: { color: colors.textPrimary, fontSize: fs.xl, fontFamily: fonts.semibold },
    closeBtn: { color: colors.textMuted, fontSize: 20, padding: spacing.xs },
    form: { padding: spacing.lg },
    label: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.medium, letterSpacing: 1, marginBottom: spacing.sm, marginTop: spacing.md },
    hintText: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular, marginBottom: spacing.sm },
    input: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: spacing.md, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.borderSubtle, minHeight: 48 },
    textArea: { height: 80, textAlignVertical: 'top' },
    row: { flexDirection: 'row', gap: spacing.md },
    halfField: { flex: 1 },
    // Dropdown
    dropdown: { backgroundColor: colors.bgCard, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.borderSubtle, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 },
    dropdownIcon: { fontSize: 20 },
    dropdownText: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.regular, flex: 1 },
    dropdownArrow: { color: colors.textDim, fontSize: 12 },
    pickerList: { backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderSubtle, marginTop: spacing.xs, overflow: 'hidden' },
    pickerItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle, minHeight: 52 },
    pickerItemActive: { backgroundColor: colors.purpleBg },
    pickerIcon: { fontSize: 20 },
    pickerItemText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.regular },
    // Toggle
    toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.bgCard, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.borderSubtle },
    toggleLabel: { color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium },
    toggleDesc: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular, marginTop: 2 },
    // Milestones
    milestoneCard: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderSubtle,
      paddingVertical: spacing.sm, paddingHorizontal: spacing.sm, marginBottom: spacing.xs, minHeight: 56,
    },
    priorityBtn: { alignItems: 'center', justifyContent: 'center', width: 36, paddingVertical: 4 },
    priorityDot: { width: 12, height: 12, borderRadius: 6 },
    priorityText: { fontSize: 9, fontFamily: fonts.medium, marginTop: 2 },
    milestoneFields: { flex: 1, marginLeft: spacing.xs },
    offsetRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    milestoneOffsetInput: {
      backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingVertical: 4, paddingHorizontal: 8,
      color: colors.textPrimary, fontSize: fs.sm, fontFamily: fonts.regular,
      borderWidth: 1, borderColor: colors.borderSubtle, width: 52, textAlign: 'center', minHeight: 32,
    },
    offsetLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular, marginLeft: 4 },
    milestoneLabelInput: {
      backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingVertical: 6, paddingHorizontal: spacing.sm,
      color: colors.textPrimary, fontSize: fs.sm, fontFamily: fonts.regular,
      borderWidth: 1, borderColor: colors.borderSubtle, minHeight: 36,
    },
    removeBtn: { padding: spacing.sm, marginLeft: 4 },
    removeBtnText: { color: colors.coral, fontSize: 16, fontFamily: fonts.medium },
    addMilestoneBtn: { paddingVertical: spacing.md, alignItems: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.purple + '40', borderStyle: 'dashed', marginTop: spacing.sm, minHeight: 48, justifyContent: 'center' },
    addMilestoneBtnText: { color: colors.purple, fontSize: fs.sm, fontFamily: fonts.medium },
    submitBtn: { backgroundColor: colors.purple, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', marginTop: spacing.xl, minHeight: 52, justifyContent: 'center' },
    submitBtnDisabled: { opacity: 0.4 },
    submitText: { color: '#FFFFFF', fontSize: fs.lg, fontFamily: fonts.semibold },
  });
