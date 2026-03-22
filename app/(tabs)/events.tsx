import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { generateId } from '../../utils/platform';
import { useTheme, useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { fonts, fontSize as fs, spacing, radius } from '../../constants/colors';
import { getAllEvents, createEvent, updateEvent, createTasksBatch, createChecklistItems } from '../../db/operations';
import { generateMilestones } from '../../db/milestone-generator';
import { EVENT_TEMPLATES } from '../../db/event-templates';
import { EventForm } from '../../components/EventForm';
import { SpectrumBar } from '../../components/SpectrumBar';
import type { SynthaEvent, EventStatus, EventTemplateType, EventChecklistItem } from '../../types';

const NEXT_STATUS: Record<EventStatus, EventStatus> = {
  planning: 'accepted',
  accepted: 'preparing',
  preparing: 'ready',
  ready: 'done',
  done: 'planning',
};

const STATUS_LABEL: Record<EventStatus, string> = {
  planning: '企画中',
  accepted: '当選',
  preparing: '準備中',
  ready: '準備完了',
  done: '終了',
};

const STATUS_COLOR_KEY: Record<EventStatus, keyof ThemeColors> = {
  planning: 'textMuted',
  accepted: 'purple',
  preparing: 'blue',
  ready: 'teal',
  done: 'teal',
};

const TEMPLATE_ICON: Record<EventTemplateType, string> = {
  comiket: '📚',
  comitia: '✏️',
  vomas: '🎤',
  general: '🎪',
};

const TEMPLATE_ACCENT: Record<EventTemplateType, keyof ThemeColors> = {
  comiket: 'coral',
  comitia: 'teal',
  vomas: 'purple',
  general: 'blue',
};

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}/${m}/${day}`;
}

export default function EventsScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [events, setEvents] = useState<SynthaEvent[]>([]);
  const [showForm, setShowForm] = useState(false);

  const loadEvents = useCallback(async () => {
    try { setEvents(await getAllEvents()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadEvents(); }, [loadEvents]));

  const handleAdd = async (data: any) => {
    const { editedMilestones, isDetailMode, ...eventData } = data;
    // 1. Create the event record
    const created = await createEvent(eventData);

    // 2. Generate milestones from edited list
    if (editedMilestones && editedMilestones.length > 0) {
      const milestones = generateMilestones(
        created.id, 'event', data.event_date,
        editedMilestones, true
      );
      if (milestones.length > 0) {
        await createTasksBatch(milestones);
      }
    }

    // 3. Generate checklist items
    const template = EVENT_TEMPLATES.find(t => t.type === data.template_type);
    if (template) {
      const filteredChecklist = template.checklist.filter(
        c => isDetailMode || c.is_simple
      );
      const checklistItems: EventChecklistItem[] = filteredChecklist.map((c, i) => ({
        id: generateId(),
        event_id: created.id,
        label: c.label,
        checked: false,
        category: c.category,
        sort_order: i,
        is_custom: false,
        metadata: {},
      }));
      if (checklistItems.length > 0) {
        await createChecklistItems(checklistItems);
      }
    }

    setShowForm(false);
    loadEvents();
  };

  const handlePress = (ev: SynthaEvent) => {
    router.push(`/event/${ev.id}`);
  };

  const activeCount = events.filter(e => e.status !== 'done').length;

  // Find next upcoming event (non-done, future or today)
  const upcomingEvents = events
    .filter(e => e.status !== 'done')
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const nextEvent = upcomingEvents.find(e => getDaysUntil(e.event_date) >= 0);
  const daysUntilNext = nextEvent ? getDaysUntil(nextEvent.event_date) : null;

  return (
    <View style={styles.container}>
      {/* Stats Card */}
      <View style={styles.statsCard}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>次のイベント</Text>
          {daysUntilNext !== null ? (
            <Text style={styles.statValue}>
              {daysUntilNext === 0 ? '今日' : `${daysUntilNext}日`}
            </Text>
          ) : (
            <Text style={[styles.statValue, { fontSize: fs.md }]}>--</Text>
          )}
          <View style={[styles.statAccent, { backgroundColor: colors.coral }]} />
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>アクティブ</Text>
          <Text style={styles.statValue}>{activeCount}</Text>
          <View style={[styles.statAccent, { backgroundColor: colors.purple }]} />
        </View>
      </View>

      {/* Event List */}
      {events.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>イベントはまだありません</Text>
          <Text style={styles.emptySubtext}>＋ ボタンからイベントを追加しましょう</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const accentColor = colors[TEMPLATE_ACCENT[item.template_type]];
            const statusColor = colors[STATUS_COLOR_KEY[item.status]];
            const templateObj = EVENT_TEMPLATES.find(t => t.type === item.template_type);
            const icon = TEMPLATE_ICON[item.template_type];

            return (
              <TouchableOpacity
                style={styles.eventCard}
                onPress={() => handlePress(item)}
                activeOpacity={0.7}
              >
                {/* Left accent bar */}
                <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

                <View style={styles.eventContent}>
                  {/* Header row: name + status badge */}
                  <View style={styles.eventHeader}>
                    <Text style={styles.eventName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                      <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                        {STATUS_LABEL[item.status]}
                      </Text>
                    </View>
                  </View>

                  {/* Date */}
                  <Text style={styles.eventDate}>{formatDate(item.event_date)}</Text>

                  {/* Template label */}
                  <Text style={styles.templateLabel}>
                    {icon} {templateObj?.label ?? item.template_type}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowForm(true)} activeOpacity={0.8}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <EventForm visible={showForm} onSubmit={handleAdd} onClose={() => setShowForm(false)} />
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
    stat: { flex: 1, alignItems: 'center' },
    statLabel: {
      color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.medium,
      letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.xs,
    },
    statValue: { color: colors.textPrimary, fontSize: fs.xxl, fontFamily: fonts.medium, marginBottom: spacing.sm },
    statAccent: { width: 30, height: 2, borderRadius: 1 },
    list: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
    eventCard: {
      flexDirection: 'row', backgroundColor: colors.bgCard,
      borderRadius: radius.lg, marginBottom: spacing.sm, overflow: 'hidden',
      borderWidth: 1, borderColor: colors.borderSubtle,
    },
    accentBar: { width: 4 },
    eventContent: { flex: 1, padding: spacing.md },
    eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
    eventName: { flex: 1, color: colors.textPrimary, fontSize: fs.md, fontFamily: fonts.medium, marginRight: spacing.sm },
    statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
    statusBadgeText: { fontSize: fs.xs, fontFamily: fonts.medium },
    eventDate: { color: colors.textMuted, fontSize: fs.sm, fontFamily: fonts.regular, marginBottom: spacing.xs },
    templateLabel: { color: colors.textDim, fontSize: fs.xs, fontFamily: fonts.regular },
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
