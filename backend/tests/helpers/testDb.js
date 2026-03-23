import Database from 'better-sqlite3';

/**
 * createTestDb()
 *
 * Returns a fresh in-memory SQLite database with the same schema
 * as /backend/db/database.js.  Each call returns a completely
 * independent instance — safe to use inside individual test files
 * without any shared-state collisions.
 */
export function createTestDb() {
  const db = new Database(':memory:');

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS habits (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      icon       TEXT,
      color      TEXT,
      is_active  INTEGER NOT NULL DEFAULT 1,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS checkins (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id  INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date      TEXT    NOT NULL,
      note      TEXT,
      UNIQUE (habit_id, date)
    );

    CREATE TABLE IF NOT EXISTS merits (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id   INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      amount     INTEGER NOT NULL,
      reason     TEXT    NOT NULL,
      awarded_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medals (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id   INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      code       TEXT    NOT NULL,
      name       TEXT    NOT NULL,
      icon       TEXT    NOT NULL,
      awarded_at TEXT    NOT NULL DEFAULT (datetime('now')),
      UNIQUE (habit_id, code)
    );

    CREATE TABLE IF NOT EXISTS goals (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id     INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      title        TEXT    NOT NULL,
      type         TEXT    NOT NULL,
      target_days  INTEGER NOT NULL,
      period_days  INTEGER,
      start_date   TEXT    NOT NULL,
      end_date     TEXT,
      status       TEXT    NOT NULL DEFAULT 'active'
    );
  `);

  return db;
}
