import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { createAdminRouter } = require('../../server/adminRoutes');
const { createAuthMiddleware, createAuthRouter } = require('../../server/authRoutes');
const { createAuthStore } = require('../../server/authStore');

function createApp(store: unknown) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', createAuthRouter({ store }));
  app.use(createAuthMiddleware(store));
  app.use('/api/admin', createAdminRouter({ store }));
  return app;
}

async function register(app: express.Application, email: string, name: string) {
  const response = await request(app)
    .post('/api/auth/register')
    .send({ email, name, password: 'correct-horse-1' })
    .expect(201);

  return response.body as { token: string; user: { id: number; email: string; role: string; status: string } };
}

describe('admin account api', () => {
  let tempDir: string;
  let app: express.Application;
  let store: { close: () => void };

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'career-ai-admin-'));
    store = createAuthStore({ dbPath: path.join(tempDir, 'auth.sqlite') });
    app = createApp(store);
  });

  afterEach(() => {
    store.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('makes the first registered user an admin and later users members', async () => {
    const admin = await register(app, 'admin@example.com', 'Admin');
    const member = await register(app, 'member@example.com', 'Member');

    expect(admin.user).toMatchObject({ email: 'admin@example.com', role: 'admin', status: 'active' });
    expect(member.user).toMatchObject({ email: 'member@example.com', role: 'member', status: 'active' });
  });

  it('allows only admins to list accounts', async () => {
    const admin = await register(app, 'admin@example.com', 'Admin');
    const member = await register(app, 'member@example.com', 'Member');

    await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${member.token}`)
      .expect(403);

    const list = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    expect(list.body.users).toEqual([
      expect.objectContaining({ email: 'admin@example.com', role: 'admin', status: 'active' }),
      expect.objectContaining({ email: 'member@example.com', role: 'member', status: 'active' }),
    ]);
    expect(list.body.users[0].passwordHash).toBeUndefined();
  });

  it('lets admins disable, re-enable, and delete member accounts without changing themselves', async () => {
    const admin = await register(app, 'admin@example.com', 'Admin');
    const member = await register(app, 'member@example.com', 'Member');

    await request(app)
      .patch(`/api/admin/users/${member.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'disabled' })
      .expect(200);

    await request(app)
      .post('/api/auth/login')
      .send({ email: 'member@example.com', password: 'correct-horse-1' })
      .expect(401);

    await request(app)
      .patch(`/api/admin/users/${member.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'active', role: 'admin', name: 'New Admin' })
      .expect(200);

    await request(app)
      .delete(`/api/admin/users/${admin.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(400);

    await request(app)
      .delete(`/api/admin/users/${member.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    const list = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    expect(list.body.users.map((user: { email: string }) => user.email)).toEqual(['admin@example.com']);
  });
});
