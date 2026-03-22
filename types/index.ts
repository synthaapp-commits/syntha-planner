export type Priority = 'low' | 'medium' | 'high';
export type TaskCategory = 'task' | 'commission' | 'event';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

// ============ コミッション ============
export type CommissionStatus = 'received' | 'in_progress' | 'delivered' | 'paid' | 'declined';
export type CommissionTemplateType = 'illustration' | 'video' | 'music' | 'live2d' | 'novel' | 'general';

// ============ イベント ============
export type EventTemplateType = 'comiket' | 'comitia' | 'vomas' | 'general';
export type EventStatus = 'planning' | 'accepted' | 'preparing' | 'ready' | 'done';

// ============ Interfaces ============
export interface Task {
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  priority: Priority;
  category: TaskCategory;
  status: TaskStatus;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Commission {
  id: string;
  client_name: string;
  description: string;
  price: number;
  deadline: string | null;
  status: CommissionStatus;
  template_type: CommissionTemplateType;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface SynthaEvent {
  id: string;
  name: string;
  event_date: string;
  template_type: EventTemplateType;
  status: EventStatus;
  metadata: Record<string, any>;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface EventChecklistItem {
  id: string;
  event_id: string;
  label: string;
  checked: boolean;
  category: 'before' | 'day' | 'after';
  sort_order: number;
  is_custom: boolean;
  metadata: Record<string, any>;
}

export interface MilestoneTemplate {
  label: string;
  offset_days: number;
  priority: Priority;
  is_simple: boolean;
}

export interface ChecklistTemplate {
  label: string;
  category: 'before' | 'day' | 'after';
  is_simple: boolean;
  condition?: string; // e.g. 'is_summer', '!is_summer'
}
