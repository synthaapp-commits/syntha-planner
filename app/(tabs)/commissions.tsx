import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { CommissionCard } from '../../components/CommissionCard';
import { CommissionForm } from '../../components/CommissionForm';
import { SpectrumBar } from '../../components/SpectrumBar';
import { getAllCommissions, createCommission, updateCommission, createTasksBatch } from '../../db/operations';
import { generateMilestones } from '../../db/milestone-generator';
import { COMMISSION_TEMPLATES } from '../../db/commission-templates';
import type { Commission, CommissionStatus } from '../../types';

const STATUS_FILTERS: { value: CommissionStatus | 'all'; label: string; color?: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'received', label: '受付' },
  { value: 'in_progress', label: '制作中' },
  { value: 'delivered', label: '納品済' },
  { value: 'paid', label: '完了' },
  { value: 'declined', label: '辞退' },
];

const NEXT_STATUS: Record<CommissionStatus, CommissionStatus> = {
  received: 'in_progress', in_progress: 'delivered',
  delivered: 'paid', paid: 'received', declined: 'received',
};

function getFilterColor(value: string, colors: ThemeColors): string {
  const map: Record<string, string> = {
    received: colors.purple, in_progress: colors.blue,
    delivered: colors.teal, paid: colors.teal, declined: colors.textDim,
  };
  return map[value] || colors.textMuted;
}

export default function CommissionsScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<CommissionStatus | 'all'>('all');

  const loadCommissions = useCallback(async () => {
    try { setCommissions(await getAllCommissions()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadCommissions(); }, [loadCommissions]));

  const handleAdd = async (data: any) => {
    const { isDetailMode, editedMilestones, ...commissionData } = data;
    const commission = await createCommission(commissionData);

    // Generate milestones from edited list
    if (commission.deadline && editedMilestones && editedMilestones.length > 0) {
      const milestones = generateMilestones(
        commission.id, 'commission', commission.deadline,
        editedMilestones, true // all edited milestones should be included
      );
      await createTasksBatch(milestones);
    }

    setShowForm(false);
    loadCommissions();
  };

  const handlePress = (c: Commission) => {
    router.push(`/commission/${c.id}`);
  };

  const activeCount = commissions.filter(c => c.status !== 'paid').length;
  const paidCount = commissions.filter(c => c.status === 'paid').length;
  const totalRevenue = commissions.filter(c => c.status === 'paid').reduce((s, c) => s + c.price, 0);
  const filtered = filter === 'all' ? commissions : commissions.filter(c => c.status === filter);

  return (
    <View style={styles.container}>
      {/* Stats */}
      <View style={styles.statsCard}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>アクティブ</Text>
          <Text style={styles.statValue}>{activeCount}</Text>
          <View style={[styles.statAccent, { backgroundColor: colors.purple }]} />
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>完了</Text>
          <Text style={styles.statValue}>{paidCount}</Text>
          <View style={[styles.statAccent, { backgroundColor: colors.teal }]} />
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>売上</Text>
          <Text style={[styles.statValue, { color: colors.amber }]} numberOfLines={1} adjustsFontSizeToFit>¥{totalRevenue.toLocaleString()}</Text>
          <View style={[styles.statAccent, { backgroundColor: colors.amber }]} />
        </View>
      </View>

      {/* Status filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {STATUS_FILTERS.map((f) => {
          const fColor = f.value === 'all' ? colors.textMuted : getFilterColor(f.value, colors);
          const isActive = filter === f.value;
          return (
            <TouchableOpacity
              key={f.value}
              style={[
                styles.filterBtn,
                isActive ? { backgroundColor: fColor + '20', borderColor: fColor } : { borderColor: colors.borderLight },
              ]}
              onPress={() => setFilter(f.value)}
            >
              <Text style={[styles.filterText, { color: isActive ? fColor : colors.textDim }]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>依頼はまだありません</Text>
          <Text style={styles.emptySubtext}>＋ ボタンから依頼を追加しましょう</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CommissionCard commission={item} onPress={handlePress} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setShowForm(true)} activeOpacity={0.8}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <CommissionForm visible={showForm} onSubmit={handleAdd} onClose={() => setShowForm(false)} />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    statsCard: {
      flexDirection: 'row', margin: spacing.md, backgroundColor: colors.bgCard,
      borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.borderSubtle,
    },
    stat: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
    statLabel: {
      color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium,
      letterSpacing: 1, textTransform: 'uppercase', marginBottom: spacing.xs,
    },
    statValue: { color: colors.textPrimary, fontSize: fs.lg, fontFamily: fonts.semibold, marginBottom: spacing.sm, textAlign: 'center' },
    statAccent: { width: 30, height: 2, borderRadius: 1 },
    filterScroll: { maxHeight: 44, marginBottom: spacing.sm },
    filterRow: { paddingHorizontal: spacing.md, gap: 6 },
    filterBtn: {
      paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill,
      borderWidth: 1,
    },
    filterText: { fontSize: fs.sm, fontFamily: fonts.medium },
    list: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.xxl },
    emptyText: { color: colors.textMuted, fontSize: fs.md, fontFamily: fonts.medium, marginBottom: spacing.sm },
    emptySubtext: { color: colors.textDim, fontSize: fs.sm, fontFamily: fonts.regular },
    fab: {
      position: 'absolute', right: spacing.lg, bottom: spacing.lg,
      width: 56, height: 56, borderRadius: 28,
      backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center',
      elevation: 8, shadowColor: colors.purple,
      shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
    },
    fabText: { color: '#FFFFFF', fontSize: 28, fontFamily: fonts.regular, marginTop: -2 },
  });
