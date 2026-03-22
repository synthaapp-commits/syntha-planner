import { getDatabase } from './schema';
import { generateId } from '../utils/platform';
import type { Task, Commission, SynthaEvent, EventChecklistItem } from '../types';

type SQLiteBindValue = any;

// ── Tasks ──

export async function getAllTasks(): Promise<Task[]> {
  const db = await getDatabase();
  return db.getAllAsync<Task>('SELECT * FROM tasks ORDER BY due_date ASC, created_at DESC');
}

export async function getTasksByDate(date: string): Promise<Task[]> {
  const db = await getDatabase();
  return db.getAllAsync<Task>(
    'SELECT * FROM tasks WHERE due_date = ? ORDER BY priority DESC, created_at ASC',
    [date]
  );
}

export async function getTasksByParent(parentId: string): Promise<Task[]> {
  const db = await getDatabase();
  return db.getAllAsync<Task>(
    'SELECT * FROM tasks WHERE parent_id = ? ORDER BY due_date ASC',
    [parentId]
  );
}

export async function createTask(
  task: Omit<Task, 'id' | 'created_at' | 'updated_at'>
): Promise<Task> {
  const db = await getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO tasks (id, title, description, due_date, priority, category, status, parent_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, task.title, task.description, task.due_date, task.priority, task.category, task.status, task.parent_id, now, now]
  );
  return { ...task, id, created_at: now, updated_at: now };
}

export async function createTasksBatch(
  tasks: Omit<Task, 'created_at' | 'updated_at'>[]
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  for (const task of tasks) {
    await db.runAsync(
      `INSERT INTO tasks (id, title, description, due_date, priority, category, status, parent_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [task.id, task.title, task.description, task.due_date, task.priority, task.category, task.status, task.parent_id, now, now]
    );
  }
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  const db = await getDatabase();
  const fields = Object.keys(updates).filter(k => k !== 'id');
  if (fields.length === 0) return;
  const sets = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (updates as Record<string, unknown>)[f] as SQLiteBindValue);
  await db.runAsync(
    `UPDATE tasks SET ${sets}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id] as SQLiteBindValue[]
  );
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}

export async function deleteTasksByParent(parentId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE parent_id = ?', [parentId]);
}

// ── Commissions ──

export async function getAllCommissions(): Promise<Commission[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM commissions ORDER BY
      CASE status
        WHEN 'received' THEN 1
        WHEN 'in_progress' THEN 2
        WHEN 'delivered' THEN 3
        WHEN 'paid' THEN 4
        WHEN 'declined' THEN 5
      END, deadline ASC`
  );
  return rows.map(r => ({ ...r, metadata: JSON.parse(r.metadata || '{}') }));
}

export async function createCommission(
  commission: Omit<Commission, 'id' | 'created_at' | 'updated_at'>
): Promise<Commission> {
  const db = await getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  const metadataStr = JSON.stringify(commission.metadata || {});
  await db.runAsync(
    `INSERT INTO commissions (id, client_name, description, price, deadline, status, template_type, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, commission.client_name, commission.description, commission.price, commission.deadline, commission.status, commission.template_type, metadataStr, now, now]
  );
  return { ...commission, id, created_at: now, updated_at: now };
}

export async function updateCommission(id: string, updates: Partial<Commission>): Promise<void> {
  const db = await getDatabase();
  const fields = Object.keys(updates).filter(k => k !== 'id');
  if (fields.length === 0) return;
  const sets = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => {
    const val = (updates as Record<string, unknown>)[f];
    if (f === 'metadata' && typeof val === 'object') return JSON.stringify(val);
    return val as SQLiteBindValue;
  });
  await db.runAsync(
    `UPDATE commissions SET ${sets}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id] as SQLiteBindValue[]
  );
}

export async function deleteCommission(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM commissions WHERE id = ?', [id]);
  await deleteTasksByParent(id);
}

// ── Events ──

export async function getAllEvents(): Promise<SynthaEvent[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM events ORDER BY
      CASE status
        WHEN 'planning' THEN 1
        WHEN 'accepted' THEN 2
        WHEN 'preparing' THEN 3
        WHEN 'ready' THEN 4
        WHEN 'done' THEN 5
      END, event_date ASC`
  );
  return rows.map(r => ({ ...r, metadata: JSON.parse(r.metadata || '{}') }));
}

export async function createEvent(
  event: Omit<SynthaEvent, 'id' | 'created_at' | 'updated_at'>
): Promise<SynthaEvent> {
  const db = await getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  const metadataStr = JSON.stringify(event.metadata || {});
  await db.runAsync(
    `INSERT INTO events (id, name, event_date, template_type, status, metadata, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, event.name, event.event_date, event.template_type, event.status, metadataStr, event.notes || '', now, now]
  );
  return { ...event, id, created_at: now, updated_at: now };
}

export async function updateEvent(id: string, updates: Partial<SynthaEvent>): Promise<void> {
  const db = await getDatabase();
  const fields = Object.keys(updates).filter(k => k !== 'id');
  if (fields.length === 0) return;
  const sets = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => {
    const val = (updates as Record<string, unknown>)[f];
    if (f === 'metadata' && typeof val === 'object') return JSON.stringify(val);
    return val as SQLiteBindValue;
  });
  await db.runAsync(
    `UPDATE events SET ${sets}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id] as SQLiteBindValue[]
  );
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM events WHERE id = ?', [id]);
  await db.runAsync('DELETE FROM event_checklist WHERE event_id = ?', [id]);
  await deleteTasksByParent(id);
}

// ── Event Checklist ──

export async function getChecklistByEvent(eventId: string): Promise<EventChecklistItem[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<any>(
    'SELECT * FROM event_checklist WHERE event_id = ? ORDER BY category, sort_order',
    [eventId]
  );
  return rows.map(r => ({
    ...r,
    checked: !!r.checked,
    is_custom: !!r.is_custom,
    metadata: JSON.parse(r.metadata || '{}'),
  }));
}

export async function createChecklistItems(items: EventChecklistItem[]): Promise<void> {
  const db = await getDatabase();
  for (const item of items) {
    await db.runAsync(
      `INSERT INTO event_checklist (id, event_id, label, checked, category, sort_order, is_custom, metadata)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [item.id, item.event_id, item.label, item.checked ? 1 : 0, item.category, item.sort_order, item.is_custom ? 1 : 0, JSON.stringify(item.metadata || {})]
    );
  }
}

export async function toggleChecklistItem(id: string, checked: boolean): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE event_checklist SET checked = ? WHERE id = ?', [checked ? 1 : 0, id]);
}

// ── Support Status ──

export interface SupportStatus {
  is_supporter: boolean;
  total_donated: number;
  ad_views: number;
  last_popup_date: string | null;
}

export async function getSupportStatus(): Promise<SupportStatus> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<any>(
    "SELECT * FROM support_status WHERE id = 'singleton'"
  );
  if (!row) return { is_supporter: false, total_donated: 0, ad_views: 0, last_popup_date: null };
  return {
    is_supporter: !!row.is_supporter,
    total_donated: row.total_donated || 0,
    ad_views: row.ad_views || 0,
    last_popup_date: row.last_popup_date || null,
  };
}

export async function updateSupportStatus(updates: Partial<SupportStatus>): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];
  if (updates.is_supporter !== undefined) { fields.push('is_supporter = ?'); values.push(updates.is_supporter ? 1 : 0); }
  if (updates.total_donated !== undefined) { fields.push('total_donated = ?'); values.push(updates.total_donated); }
  if (updates.ad_views !== undefined) { fields.push('ad_views = ?'); values.push(updates.ad_views); }
  if (updates.last_popup_date !== undefined) { fields.push('last_popup_date = ?'); values.push(updates.last_popup_date); }
  if (fields.length === 0) return;
  await db.runAsync(
    `UPDATE support_status SET ${fields.join(', ')}, updated_at = datetime('now') WHERE id = 'singleton'`,
    values
  );
}

export async function shouldShowSupportPopup(): Promise<boolean> {
  const status = await getSupportStatus();
  // Never show to supporters
  if (status.is_supporter) return false;
  // Check last popup date (14 days cooldown)
  if (status.last_popup_date) {
    const last = new Date(status.last_popup_date);
    const now = new Date();
    const daysSince = Math.ceil((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSince < 14) return false;
  }
  // Check active commissions (3+ = busy, don't show)
  const db = await getDatabase();
  const activeRow = await db.getFirstAsync<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM commissions WHERE status IN ('received', 'in_progress')"
  );
  if (activeRow && activeRow.cnt >= 3) return false;
  // Check events within 3 days
  const now = new Date();
  const threeDaysLater = new Date(now);
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);
  const todayStr = now.toISOString().split('T')[0];
  const futureStr = threeDaysLater.toISOString().split('T')[0];
  const nearEvent = await db.getFirstAsync<{ cnt: number }>(
    "SELECT COUNT(*) as cnt FROM events WHERE event_date >= ? AND event_date <= ? AND status != 'done'",
    [todayStr, futureStr]
  );
  if (nearEvent && nearEvent.cnt > 0) return false;
  return true;
}
