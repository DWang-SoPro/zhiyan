const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PASSWORD_ITERATIONS = 120000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function serializeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role || 'member',
    status: row.status || 'active',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto
    .pbkdf2Sync(String(password), salt, PASSWORD_ITERATIONS, 32, 'sha256')
    .toString('hex');
  return `pbkdf2_sha256$${PASSWORD_ITERATIONS}$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  const [algorithm, iterations, salt, expected] = String(storedHash || '').split('$');
  if (algorithm !== 'pbkdf2_sha256' || !iterations || !salt || !expected) return false;

  const actual = crypto
    .pbkdf2Sync(String(password), salt, Number(iterations), 32, 'sha256')
    .toString('hex');

  const actualBuffer = Buffer.from(actual, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

class AuthStore {
  constructor(dbPath) {
    this.dbPath = dbPath || path.join(__dirname, 'data', 'auth.sqlite');
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA foreign_keys = ON');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'member',
        status TEXT NOT NULL DEFAULT 'active',
        profile_json TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        last_used_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    this.migrateUsersTable();
    this.ensureAdminExists();
  }

  migrateUsersTable() {
    const columns = this.db.prepare('PRAGMA table_info(users)').all().map((column) => column.name);
    if (!columns.includes('role')) {
      this.db.prepare("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'member'").run();
    }
    if (!columns.includes('status')) {
      this.db.prepare("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'").run();
    }
  }

  ensureAdminExists() {
    const admin = this.db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (admin) return;

    const firstUser = this.db.prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1').get();
    if (firstUser) {
      this.db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(firstUser.id);
    }
  }

  getUserCount() {
    const row = this.db.prepare('SELECT COUNT(*) AS count FROM users').get();
    return Number(row?.count || 0);
  }

  createUser({ email, password, name }) {
    const normalizedEmail = normalizeEmail(email);
    const now = Date.now();
    const passwordHash = hashPassword(password);
    const displayName = String(name || normalizedEmail.split('@')[0]).trim();
    const role = this.getUserCount() === 0 ? 'admin' : 'member';

    try {
      const result = this.db
        .prepare(`
          INSERT INTO users (email, name, password_hash, role, status, profile_json, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(normalizedEmail, displayName, passwordHash, role, 'active', JSON.stringify({ name: displayName }), now, now);

      return this.getUserById(Number(result.lastInsertRowid));
    } catch (error) {
      if (String(error.message || '').includes('UNIQUE')) {
        const duplicate = new Error('Email already registered');
        duplicate.code = 'DUPLICATE_EMAIL';
        throw duplicate;
      }
      throw error;
    }
  }

  seedAdmin({ email, password, name }) {
    const normalizedEmail = normalizeEmail(email);
    const displayName = String(name || '管理员').trim();
    const now = Date.now();
    const passwordHash = hashPassword(password);
    const existing = this.getUserByEmail(normalizedEmail);

    if (existing) {
      this.db
        .prepare(`
          UPDATE users
          SET name = ?, password_hash = ?, role = 'admin', status = 'active', updated_at = ?
          WHERE id = ?
        `)
        .run(displayName, passwordHash, now, existing.id);
      return this.getUserById(existing.id);
    }

    const result = this.db
      .prepare(`
        INSERT INTO users (email, name, password_hash, role, status, profile_json, created_at, updated_at)
        VALUES (?, ?, ?, 'admin', 'active', ?, ?, ?)
      `)
      .run(normalizedEmail, displayName, passwordHash, JSON.stringify({ name: displayName }), now, now);

    return this.getUserById(Number(result.lastInsertRowid));
  }

  getUserById(id) {
    return serializeUser(this.db.prepare('SELECT * FROM users WHERE id = ?').get(id));
  }

  getUserByEmail(email) {
    return this.db.prepare('SELECT * FROM users WHERE email = ?').get(normalizeEmail(email));
  }

  login({ email, password }) {
    const row = this.getUserByEmail(email);
    if (!row || row.status !== 'active' || !verifyPassword(password, row.password_hash)) return null;

    return {
      user: serializeUser(row),
      token: this.createSession(row.id),
    };
  }

  createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    this.db
      .prepare(`
        INSERT INTO sessions (token, user_id, created_at, expires_at, last_used_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(token, userId, now, now + SESSION_TTL_MS, now);
    return token;
  }

  getUserByToken(token) {
    if (!token) return null;
    const now = Date.now();
    const row = this.db
      .prepare(`
        SELECT users.*
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token = ? AND sessions.expires_at > ? AND users.status = 'active'
      `)
      .get(token, now);

    if (!row) return null;
    this.db.prepare('UPDATE sessions SET last_used_at = ? WHERE token = ?').run(now, token);
    return serializeUser(row);
  }

  revokeSession(token) {
    if (!token) return;
    this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }

  listUsers() {
    return this.db
      .prepare('SELECT * FROM users ORDER BY id ASC')
      .all()
      .map(serializeUser);
  }

  updateUser(id, updates) {
    const current = this.getUserById(id);
    if (!current) return null;

    const nextName = Object.prototype.hasOwnProperty.call(updates, 'name')
      ? String(updates.name || '').trim()
      : current.name;
    const nextRole = updates.role || current.role;
    const nextStatus = updates.status || current.status;
    const now = Date.now();

    this.db
      .prepare(`
        UPDATE users
        SET name = ?, role = ?, status = ?, updated_at = ?
        WHERE id = ?
      `)
      .run(nextName || current.name, nextRole, nextStatus, now, id);

    if (nextStatus !== 'active') {
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    }

    return this.getUserById(id);
  }

  deleteUser(id) {
    const result = this.db.prepare('DELETE FROM users WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getProfile(userId) {
    const row = this.db.prepare('SELECT profile_json, name, email FROM users WHERE id = ?').get(userId);
    if (!row) return {};
    try {
      return JSON.parse(row.profile_json || '{}');
    } catch (error) {
      return { name: row.name, email: row.email };
    }
  }

  updateProfile(userId, profileData) {
    const current = this.getProfile(userId);
    const merged = { ...current, ...profileData };
    const name = String(merged.name || '').trim();
    const now = Date.now();

    this.db
      .prepare(`
        UPDATE users
        SET profile_json = ?, name = COALESCE(NULLIF(?, ''), name), updated_at = ?
        WHERE id = ?
      `)
      .run(JSON.stringify(merged), name, now, userId);

    return merged;
  }

  close() {
    this.db.close();
  }
}

module.exports = {
  AuthStore,
  createAuthStore: (options = {}) => new AuthStore(options.dbPath),
  normalizeEmail,
  verifyPassword,
};
