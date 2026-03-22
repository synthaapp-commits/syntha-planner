import { Platform } from 'react-native';

export interface DatabaseAdapter {
  getAllAsync<T>(sql: string, params?: any[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, params?: any[]): Promise<T | null>;
  runAsync(sql: string, params?: any[]): Promise<void>;
  execAsync(sql: string): Promise<void>;
}

let db: DatabaseAdapter | null = null;

export async function getDatabase(): Promise<DatabaseAdapter> {
  if (!db) {
    if (Platform.OS === 'web') {
      const { getWebDatabase } = require('./web-storage');
      db = getWebDatabase();
    } else {
      const SQLite = require('expo-sqlite');
      db = await SQLite.openDatabaseAsync('syntha-planner.db');
      await initNativeDatabase(db);
    }
  }
  return db!;
}

async function initNativeDatabase(database: any): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      due_date TEXT,
      priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
      category TEXT CHECK(category IN ('task', 'commission', 'event')) DEFAULT 'task',
      status TEXT CHECK(status IN ('todo', 'in_progress', 'review', 'done')) DEFAULT 'todo',
      parent_id TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS commissions (
      id TEXT PRIMARY KEY,
      client_name TEXT DEFAULT '',
      description TEXT DEFAULT '',
      price INTEGER DEFAULT 0,
      deadline TEXT,
      status TEXT DEFAULT 'received',
      template_type TEXT DEFAULT 'general',
      metadata TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      event_date TEXT NOT NULL,
      template_type TEXT,
      status TEXT DEFAULT 'planning',
      metadata TEXT DEFAULT '{}',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS event_checklist (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      label TEXT NOT NULL,
      checked INTEGER DEFAULT 0,
      category TEXT,
      sort_order INTEGER DEFAULT 0,
      is_custom INTEGER DEFAULT 0,
      metadata TEXT DEFAULT '{}',
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    CREATE TABLE IF NOT EXISTS support_status (
      id TEXT PRIMARY KEY DEFAULT 'singleton',
      is_supporter INTEGER DEFAULT 0,
      total_donated INTEGER DEFAULT 0,
      ad_views INTEGER DEFAULT 0,
      last_popup_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    INSERT OR IGNORE INTO support_status (id) VALUES ('singleton');
  `);

  // Migration: add metadata to commissions if missing
  try {
    await database.execAsync(`ALTER TABLE commissions ADD COLUMN metadata TEXT DEFAULT '{}'`);
  } catch (_) {
    // Column already exists
  }
}
