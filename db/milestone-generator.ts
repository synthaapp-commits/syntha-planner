import { generateId } from '../utils/platform';
import type { Task, TaskCategory, MilestoneTemplate } from '../types';

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateMilestones(
  parentId: string,
  parentCategory: TaskCategory,
  baseDate: string,
  templates: MilestoneTemplate[],
  isDetailMode: boolean
): Omit<Task, 'created_at' | 'updated_at'>[] {
  return templates
    .filter(t => isDetailMode || t.is_simple)
    .map(t => ({
      id: generateId(),
      title: t.label,
      description: '',
      due_date: addDays(baseDate, t.offset_days),
      priority: t.priority,
      category: parentCategory,
      status: 'todo' as const,
      parent_id: parentId,
    }));
}
