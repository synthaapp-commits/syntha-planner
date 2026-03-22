import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useThemedStyles } from '../../contexts/ThemeContext';
import type { ThemeColors } from '../../constants/colors';
import { CalendarHeader } from '../../components/calendar/CalendarHeader';
import { MonthlyView } from '../../components/calendar/MonthlyView';
import { WeeklyView } from '../../components/calendar/WeeklyView';
import { DailyView } from '../../components/calendar/DailyView';
import { getTasksByDate, createTask, getAllTasks } from '../../db/operations';
import { formatDate, navigate as navigateDate } from '../../utils/calendar';
import type { CalendarViewMode } from '../../utils/calendar';
import type { Task } from '../../types';

export default function CalendarScreen() {
  const styles = useThemedStyles(createStyles);
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState<CalendarViewMode>('week');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [taskCountMap, setTaskCountMap] = useState<Record<string, number>>({});
  const [tasksByDate, setTasksByDate] = useState<Record<string, Task[]>>({});
  const [showForm, setShowForm] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const dateStr = formatDate(selectedDate);
      const dayTasks = await getTasksByDate(dateStr);
      setTasks(dayTasks);
      const all = await getAllTasks();
      setAllTasks(all);
      const counts: Record<string, number> = {};
      const byDate: Record<string, Task[]> = {};
      all.forEach((t) => {
        if (t.due_date) {
          counts[t.due_date] = (counts[t.due_date] || 0) + 1;
          if (!byDate[t.due_date]) byDate[t.due_date] = [];
          byDate[t.due_date].push(t);
        }
      });
      setTaskCountMap(counts);
      setTasksByDate(byDate);
    } catch (e) {
      console.error('Failed to load tasks:', e);
    }
  }, [selectedDate]);

  useFocusEffect(useCallback(() => { loadTasks(); }, [loadTasks]));

  const handleAddTask = async (taskData: any) => {
    try {
      await createTask({ ...taskData, category: 'task', parent_id: null });
      setShowForm(false);
      loadTasks();
    } catch (e) {
      console.error('Failed to create task:', e);
    }
  };

  const renderView = () => {
    const commonProps = {
      selectedDate, tasks, taskCountMap, tasksByDate, allTasks,
      onSelectDate: setSelectedDate,
      onAddTask: handleAddTask,
      showForm, onShowForm: setShowForm,
    };
    switch (viewMode) {
      case 'month': return <MonthlyView {...commonProps} />;
      case 'week': return <WeeklyView {...commonProps} />;
      case 'day': return <DailyView {...commonProps} />;
    }
  };

  return (
    <View style={styles.container}>
      <CalendarHeader
        selectedDate={selectedDate}
        viewMode={viewMode}
        onChangeMode={setViewMode}
        onNavigate={(d) => setSelectedDate(navigateDate(selectedDate, viewMode, d))}
        onToday={() => setSelectedDate(new Date())}
      />
      {renderView()}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
  });
