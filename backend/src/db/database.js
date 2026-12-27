import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { initializeSchema } from './schema.js';
import { seedDatabaseIfEmpty } from './seed.js';

/**
 * Open (or create) the SQLite database with WAL mode and foreign keys enabled,
 * initialize tables, and seed initial restaurants/menus if empty.
 * @param {string} dbPath
 * @returns {import('better-sqlite3').Database}
 */
export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  initializeSchema(db);
  seedDatabaseIfEmpty(db);

  return db;
}
