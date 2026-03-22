/**
 * Web-compatible storage layer using localStorage
 * Mimics expo-sqlite's interface for operations.ts compatibility
 */

type Row = Record<string, any>;

interface WebDB {
  tables: Record<string, Row[]>;
}

const STORAGE_KEY = 'syntha-planner-db';

function loadDB(): WebDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { tables: {} };
}

function saveDB(db: WebDB): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function ensureTable(db: WebDB, table: string): void {
  if (!db.tables[table]) db.tables[table] = [];
}

class WebSQLiteDatabase {
  private db: WebDB;

  constructor() {
    this.db = loadDB();
    // Ensure all tables exist
    ['tasks', 'commissions', 'events', 'event_checklist', 'support_status'].forEach(t => ensureTable(this.db, t));
    // Ensure support_status singleton
    if (this.db.tables.support_status.length === 0) {
      this.db.tables.support_status.push({
        id: 'singleton', is_supporter: 0, total_donated: 0,
        ad_views: 0, last_popup_date: null,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });
    }
    saveDB(this.db);
  }

  private parseSQL(sql: string): { action: string; table: string } {
    const normalized = sql.trim().replace(/\s+/g, ' ').toUpperCase();
    if (normalized.startsWith('INSERT')) {
      const match = sql.match(/INTO\s+(\w+)/i);
      return { action: 'INSERT', table: match?.[1] || '' };
    }
    if (normalized.startsWith('SELECT')) {
      const match = sql.match(/FROM\s+(\w+)/i);
      return { action: 'SELECT', table: match?.[1] || '' };
    }
    if (normalized.startsWith('UPDATE')) {
      const match = sql.match(/UPDATE\s+(\w+)/i);
      return { action: 'UPDATE', table: match?.[1] || '' };
    }
    if (normalized.startsWith('DELETE')) {
      const match = sql.match(/FROM\s+(\w+)/i);
      return { action: 'DELETE', table: match?.[1] || '' };
    }
    return { action: 'UNKNOWN', table: '' };
  }

  async getAllAsync<T>(sql: string, params: any[] = []): Promise<T[]> {
    this.db = loadDB();
    const { table } = this.parseSQL(sql);
    if (!table || !this.db.tables[table]) return [];

    let rows = [...this.db.tables[table]];

    // Handle WHERE clauses
    const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+LIMIT|\s*$)/i);
    if (whereMatch && params.length > 0) {
      rows = this.applyWhere(rows, whereMatch[1], params);
    }

    // Handle ORDER BY
    const orderMatch = sql.match(/ORDER BY\s+(.+?)(?:\s+LIMIT|\s*$)/i);
    if (orderMatch) {
      rows = this.applyOrderBy(rows, orderMatch[1]);
    }

    return rows as T[];
  }

  async getFirstAsync<T>(sql: string, params: any[] = []): Promise<T | null> {
    const results = await this.getAllAsync<T>(sql, params);

    // Handle COUNT queries
    if (sql.toUpperCase().includes('COUNT(*)')) {
      const { table } = this.parseSQL(sql);
      let rows = this.db.tables[table] || [];
      const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+LIMIT|\s*$)/i);
      if (whereMatch && params.length > 0) {
        rows = this.applyWhere(rows, whereMatch[1], params);
      }
      return { cnt: rows.length } as any;
    }

    return results.length > 0 ? results[0] : null;
  }

  async runAsync(sql: string, params: any[] = []): Promise<void> {
    this.db = loadDB();
    const { action, table } = this.parseSQL(sql);
    ensureTable(this.db, table);

    switch (action) {
      case 'INSERT': {
        const colMatch = sql.match(/\(([^)]+)\)\s*VALUES/i);
        if (!colMatch) break;
        const cols = colMatch[1].split(',').map(c => c.trim());
        const row: Row = {};
        cols.forEach((col, i) => {
          row[col] = params[i] !== undefined ? params[i] : null;
        });
        this.db.tables[table].push(row);
        break;
      }
      case 'UPDATE': {
        const setMatch = sql.match(/SET\s+(.+?)\s+WHERE/i);
        const whereMatch = sql.match(/WHERE\s+(.+)$/i);
        if (!setMatch || !whereMatch) break;

        const setParts = setMatch[1].split(',').map(s => s.trim());
        const setParams = params.slice(0, setParts.length);
        const whereParams = params.slice(setParts.length);

        const rows = this.applyWhere(this.db.tables[table], whereMatch[1], whereParams);
        const ids = new Set(rows.map(r => r.id));

        this.db.tables[table] = this.db.tables[table].map(row => {
          if (!ids.has(row.id)) return row;
          const updated = { ...row };
          setParts.forEach((part, i) => {
            const colMatch = part.match(/(\w+)\s*=/);
            if (colMatch) {
              const col = colMatch[1];
              if (col === 'updated_at') {
                updated[col] = new Date().toISOString();
              } else if (setParams[i] !== undefined) {
                updated[col] = setParams[i];
              }
            }
          });
          return updated;
        });
        break;
      }
      case 'DELETE': {
        const whereMatch2 = sql.match(/WHERE\s+(.+)$/i);
        if (!whereMatch2) {
          this.db.tables[table] = [];
        } else {
          const toDelete = this.applyWhere(this.db.tables[table], whereMatch2[1], params);
          const deleteIds = new Set(toDelete.map(r => r.id));
          this.db.tables[table] = this.db.tables[table].filter(r => !deleteIds.has(r.id));
        }
        break;
      }
    }

    saveDB(this.db);
  }

  async execAsync(_sql: string): Promise<void> {
    // For schema creation - tables are managed in constructor
    // For migrations - no-op on web
  }

  private applyWhere(rows: Row[], whereClause: string, params: any[]): Row[] {
    // Handle simple conditions: col = ?, col IN (...), col >= ?, col <= ?
    const conditions = whereClause.split(/\s+AND\s+/i);
    let paramIdx = 0;
    let result = [...rows];

    for (const cond of conditions) {
      const trimmed = cond.trim();

      if (trimmed.match(/(\w+)\s*=\s*\?/)) {
        const col = trimmed.match(/(\w+)\s*=/)?.[1];
        if (col && paramIdx < params.length) {
          const val = params[paramIdx++];
          result = result.filter(r => String(r[col]) === String(val));
        }
      } else if (trimmed.match(/(\w+)\s+IN\s*\(/i)) {
        const col = trimmed.match(/(\w+)\s+IN/i)?.[1];
        // Count question marks
        const qCount = (trimmed.match(/\?/g) || []).length;
        const vals = params.slice(paramIdx, paramIdx + qCount);
        paramIdx += qCount;
        if (col) {
          result = result.filter(r => vals.includes(r[col]));
        }
      } else if (trimmed.match(/(\w+)\s*>=\s*\?/)) {
        const col = trimmed.match(/(\w+)\s*>=/)?.[1];
        if (col && paramIdx < params.length) {
          const val = params[paramIdx++];
          result = result.filter(r => r[col] >= val);
        }
      } else if (trimmed.match(/(\w+)\s*<=\s*\?/)) {
        const col = trimmed.match(/(\w+)\s*<=/)?.[1];
        if (col && paramIdx < params.length) {
          const val = params[paramIdx++];
          result = result.filter(r => r[col] <= val);
        }
      } else if (trimmed.match(/(\w+)\s*!=\s*'(\w+)'/)) {
        const match = trimmed.match(/(\w+)\s*!=\s*'(\w+)'/);
        if (match) {
          result = result.filter(r => r[match[1]] !== match[2]);
        }
      }
    }

    return result;
  }

  private applyOrderBy(rows: Row[], orderClause: string): Row[] {
    const parts = orderClause.split(',').map(s => s.trim());
    return [...rows].sort((a, b) => {
      for (const part of parts) {
        // Handle CASE expressions (just use natural order)
        if (part.toUpperCase().includes('CASE')) continue;

        const match = part.match(/(\w+)\s*(ASC|DESC)?/i);
        if (!match) continue;
        const col = match[1];
        const desc = match[2]?.toUpperCase() === 'DESC';
        const aVal = a[col] ?? '';
        const bVal = b[col] ?? '';
        if (aVal < bVal) return desc ? 1 : -1;
        if (aVal > bVal) return desc ? -1 : 1;
      }
      return 0;
    });
  }
}

let webDb: WebSQLiteDatabase | null = null;

export function getWebDatabase(): WebSQLiteDatabase {
  if (!webDb) {
    webDb = new WebSQLiteDatabase();
  }
  return webDb;
}
