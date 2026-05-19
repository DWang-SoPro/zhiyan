const path = require('node:path');
const express = require('express');
const { createAuthStore, normalizeEmail } = require('./authStore');

let defaultAuthStore;
const DEFAULT_ADMIN_EMAIL = 'admin@example.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin123456!';
const DEFAULT_ADMIN_NAME = '管理员';

function getSeedAdminConfig() {
  const isProduction = process.env.NODE_ENV === 'production';
  const email = process.env.ADMIN_EMAIL || (!isProduction ? DEFAULT_ADMIN_EMAIL : '');
  const password = process.env.ADMIN_PASSWORD || (!isProduction ? DEFAULT_ADMIN_PASSWORD : '');
  const name = process.env.ADMIN_NAME || DEFAULT_ADMIN_NAME;

  if (!email || !password) return null;
  return { email, password, name };
}

function getDefaultAuthStore() {
  if (!defaultAuthStore) {
    defaultAuthStore = createAuthStore({
      dbPath: process.env.AUTH_DB_PATH || path.join(__dirname, 'data', 'auth.sqlite'),
    });
    const seedAdmin = getSeedAdminConfig();
    if (seedAdmin) {
      defaultAuthStore.seedAdmin(seedAdmin);
    }
  }
  return defaultAuthStore;
}

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  const match = String(header).match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function validateCredentials({ email, password, name }, requireName = false) {
  const normalizedEmail = normalizeEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return 'Please enter a valid email address.';
  }
  if (String(password || '').length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (requireName && !String(name || '').trim()) {
    return 'Name is required.';
  }
  return '';
}

function createAuthRouter(options = {}) {
  const store = options.store || createAuthStore({ dbPath: options.dbPath });
  const router = express.Router();

  router.post('/register', (req, res) => {
    const error = validateCredentials(req.body || {}, true);
    if (error) return res.status(400).json({ error });

    try {
      const user = store.createUser(req.body);
      const token = store.createSession(user.id);
      return res.status(201).json({ user, token });
    } catch (err) {
      if (err.code === 'DUPLICATE_EMAIL') {
        return res.status(409).json({ error: 'Email already registered.' });
      }
      console.error('[Auth] Register failed:', err);
      return res.status(500).json({ error: 'Failed to register user.' });
    }
  });

  router.post('/login', (req, res) => {
    const error = validateCredentials(req.body || {}, false);
    if (error) return res.status(400).json({ error });

    const result = store.login(req.body);
    if (!result) return res.status(401).json({ error: 'Invalid email or password.' });
    return res.json(result);
  });

  router.get('/me', (req, res) => {
    const user = store.getUserByToken(getBearerToken(req));
    if (!user) return res.status(401).json({ error: 'Not authenticated.' });
    return res.json({ user });
  });

  router.post('/logout', (req, res) => {
    store.revokeSession(getBearerToken(req));
    return res.json({ success: true });
  });

  return router;
}

function createAuthMiddleware(store) {
  const authStore = store || getDefaultAuthStore();
  return (req, _res, next) => {
    const user = authStore.getUserByToken(getBearerToken(req));
    if (user) req.authUser = user;
    next();
  };
}

module.exports = {
  createAuthRouter,
  createAuthMiddleware,
  getDefaultAuthStore,
  getBearerToken,
  getSeedAdminConfig,
};
