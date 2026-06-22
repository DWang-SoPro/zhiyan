const path = require('node:path');
const express = require('express');
const { createAuthStore, normalizeEmail } = require('./authStore');

let defaultAuthStore;
const SESSION_COOKIE_NAME = 'career_ai_session';
const SESSION_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const DEFAULT_ADMIN_EMAIL = 'admin@example.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin123456!';
const DEFAULT_ADMIN_NAME = '管理员';
const UNSAFE_PRODUCTION_ADMIN_PASSWORDS = new Set([
  DEFAULT_ADMIN_PASSWORD,
  'replace_with_a_strong_password',
  'password',
  'admin',
]);

function getSeedAdminConfig() {
  const isProduction = process.env.NODE_ENV === 'production';
  const email = process.env.ADMIN_EMAIL || (!isProduction ? DEFAULT_ADMIN_EMAIL : '');
  const password = process.env.ADMIN_PASSWORD || (!isProduction ? DEFAULT_ADMIN_PASSWORD : '');
  const name = process.env.ADMIN_NAME || DEFAULT_ADMIN_NAME;

  if (!email || !password) return null;
  if (isProduction && UNSAFE_PRODUCTION_ADMIN_PASSWORDS.has(String(password).trim())) {
    throw new Error('Unsafe production admin seed password. Set ADMIN_PASSWORD to a unique strong password.');
  }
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

function parseCookies(cookieHeader) {
  return String(cookieHeader || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((cookies, part) => {
      const eqIndex = part.indexOf('=');
      if (eqIndex === -1) return cookies;
      const key = part.slice(0, eqIndex).trim();
      const value = part.slice(eqIndex + 1).trim();
      if (key) cookies[key] = decodeURIComponent(value);
      return cookies;
    }, {});
}

function getRequestAuthToken(req) {
  return getBearerToken(req) || parseCookies(req.headers.cookie)[SESSION_COOKIE_NAME] || '';
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api',
  };
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: SESSION_COOKIE_MAX_AGE_MS,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions());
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
      setSessionCookie(res, token);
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
    setSessionCookie(res, result.token);
    return res.json(result);
  });

  router.get('/me', (req, res) => {
    const user = store.getUserByToken(getRequestAuthToken(req));
    if (!user) return res.status(401).json({ error: 'Not authenticated.' });
    return res.json({ user });
  });

  router.post('/logout', (req, res) => {
    store.revokeSession(getRequestAuthToken(req));
    clearSessionCookie(res);
    return res.json({ success: true });
  });

  return router;
}

function createAuthMiddleware(store) {
  const authStore = store || getDefaultAuthStore();
  return (req, _res, next) => {
    const user = authStore.getUserByToken(getRequestAuthToken(req));
    if (user) req.authUser = user;
    next();
  };
}

module.exports = {
  createAuthRouter,
  createAuthMiddleware,
  getDefaultAuthStore,
  getBearerToken,
  getRequestAuthToken,
  getSeedAdminConfig,
};
