-- Add a read-only 'viewer' role and flag the main (base) admin account with is_main = 1.
--
-- SQLite cannot extend a CHECK constraint in place, so the users table is rebuilt:
--   * role CHECK now accepts 'viewer'
--   * new is_main INTEGER NOT NULL DEFAULT 0 column
--   * the lowest-id existing admin is marked is_main = 1 (the base account)
--
-- Safe on BOTH an existing database (users table has no is_main yet) and a fresh one
-- (0001 created the old users table, 0002 seeded no users): the is_main value is computed,
-- never read from the source row, so it works either way.

CREATE TABLE IF NOT EXISTS users_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK(role IN ('admin','editor','viewer')),
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','hidden')),
  reset_token TEXT NULL,
  reset_expires INTEGER NULL,
  is_main INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

INSERT INTO users_new (id, full_name, email, password_hash, role, status, reset_token, reset_expires, is_main, created_at)
SELECT
  id, full_name, email, password_hash, role, status, reset_token, reset_expires,
  CASE WHEN role = 'admin' AND id = (SELECT MIN(id) FROM users WHERE role = 'admin') THEN 1 ELSE 0 END AS is_main,
  COALESCE(created_at, datetime('now')) AS created_at
FROM users;

DROP TABLE users;
ALTER TABLE users_new RENAME TO users;
