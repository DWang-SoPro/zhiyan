const express = require('express');

const VALID_ROLES = new Set(['admin', 'member']);
const VALID_STATUSES = new Set(['active', 'disabled']);

function requireAdmin(req, res, next) {
  if (!req.authUser) return res.status(401).json({ error: 'Not authenticated.' });
  if (req.authUser.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  next();
}

function parseUserId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : 0;
}

function buildUserUpdates(body = {}) {
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    const name = String(body.name || '').trim();
    if (!name) return { error: 'Name is required.' };
    updates.name = name;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'role')) {
    if (!VALID_ROLES.has(body.role)) return { error: 'Invalid role.' };
    updates.role = body.role;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (!VALID_STATUSES.has(body.status)) return { error: 'Invalid status.' };
    updates.status = body.status;
  }

  if (Object.keys(updates).length === 0) return { error: 'No supported updates.' };
  return { updates };
}

function createAdminRouter(options = {}) {
  if (!options.store) throw new Error('Admin routes require an auth store.');

  const router = express.Router();
  const store = options.store;

  router.use(requireAdmin);

  router.get('/users', (_req, res) => {
    res.json({ users: store.listUsers() });
  });

  router.patch('/users/:id', (req, res) => {
    const id = parseUserId(req);
    if (!id) return res.status(400).json({ error: 'Invalid user id.' });

    const { updates, error } = buildUserUpdates(req.body || {});
    if (error) return res.status(400).json({ error });

    const isChangingOwnAccess =
      req.authUser.id === id && (updates.role !== undefined || updates.status !== undefined);
    if (isChangingOwnAccess) {
      return res.status(400).json({ error: 'Admins cannot change their own access.' });
    }

    const user = store.updateUser(id, updates);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user });
  });

  router.delete('/users/:id', (req, res) => {
    const id = parseUserId(req);
    if (!id) return res.status(400).json({ error: 'Invalid user id.' });
    if (req.authUser.id === id) {
      return res.status(400).json({ error: 'Admins cannot delete their own account.' });
    }

    const deleted = store.deleteUser(id);
    if (!deleted) return res.status(404).json({ error: 'User not found.' });
    return res.json({ success: true });
  });

  return router;
}

module.exports = {
  createAdminRouter,
};
