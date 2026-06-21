import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { createAuthRouter } = require('../../server/authRoutes');
const { createAuthStore } = require('../../server/authStore');
const { getSeedAdminConfig } = require('../../server/authRoutes');

function createApp(store: unknown) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', createAuthRouter({ store }));
  return app;
}

describe('auth api', () => {
  const originalEnv = { ...process.env };
  let tempDir: string;
  let dbPath: string;
  let app: express.Application;
  let store: {
    close: () => void;
    seedAdmin: (input: { email: string; password: string; name: string }) => unknown;
  };

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'career-ai-auth-'));
    dbPath = path.join(tempDir, 'auth.sqlite');
    store = createAuthStore({ dbPath });
    app = createApp(store);
  });

  afterEach(() => {
    store.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
    process.env = { ...originalEnv };
  });

  it('registers a user and returns the current user for the issued token', async () => {
    const register = await request(app)
      .post('/api/auth/register')
      .send({ email: 'Ada@Example.com', password: 'correct-horse-1', name: 'Ada' })
      .expect(201);

    expect(register.body.token).toEqual(expect.any(String));
    expect(register.headers['set-cookie']?.[0]).toContain('HttpOnly');
    expect(register.body.user).toMatchObject({
      email: 'ada@example.com',
      name: 'Ada',
    });
    expect(register.body.user.passwordHash).toBeUndefined();

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${register.body.token}`)
      .expect(200);

    expect(me.body.user).toMatchObject({
      email: 'ada@example.com',
      name: 'Ada',
    });
  });

  it('authenticates /me with the HttpOnly session cookie', async () => {
    const register = await request(app)
      .post('/api/auth/register')
      .send({ email: 'cookie@example.com', password: 'correct-horse-1', name: 'Cookie User' })
      .expect(201);

    const cookie = register.headers['set-cookie'];
    expect(cookie?.[0]).toContain('HttpOnly');

    const me = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(200);

    expect(me.body.user).toMatchObject({
      email: 'cookie@example.com',
      name: 'Cookie User',
    });
  });

  it('rejects unsafe admin seed passwords in production', () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: 'production',
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'Admin123456!',
      ADMIN_NAME: 'Admin',
    };

    expect(() => getSeedAdminConfig()).toThrow(/unsafe/i);
  });

  it('accepts explicit strong admin seed credentials in production', () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: 'production',
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'A-long-unique-admin-password-2026!',
      ADMIN_NAME: 'Admin',
    };

    expect(getSeedAdminConfig()).toEqual({
      email: 'admin@example.com',
      password: 'A-long-unique-admin-password-2026!',
      name: 'Admin',
    });
  });

  it('seeds an admin account that can log in before regular users register', async () => {
    const admin = store.seedAdmin({
      email: 'admin@example.com',
      password: 'Admin123456!',
      name: '管理员',
    }) as { email: string; name: string; role: string; status: string };

    expect(admin).toMatchObject({
      email: 'admin@example.com',
      name: '管理员',
      role: 'admin',
      status: 'active',
    });

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'Admin123456!' })
      .expect(200);

    expect(login.headers['set-cookie']?.[0]).toContain('HttpOnly');
    expect(login.body.user).toMatchObject({
      email: 'admin@example.com',
      role: 'admin',
    });

    const member = await request(app)
      .post('/api/auth/register')
      .send({ email: 'member@example.com', password: 'correct-horse-1', name: 'Member' })
      .expect(201);

    expect(member.body.user).toMatchObject({
      email: 'member@example.com',
      role: 'member',
    });
  });

  it('rejects duplicate email registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'ada@example.com', password: 'correct-horse-1', name: 'Ada' })
      .expect(201);

    const duplicate = await request(app)
      .post('/api/auth/register')
      .send({ email: 'ADA@example.com', password: 'correct-horse-2', name: 'Ada 2' })
      .expect(409);

    expect(duplicate.body.error).toContain('already');
  });

  it('logs in with valid credentials and rejects invalid passwords', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'ada@example.com', password: 'correct-horse-1', name: 'Ada' })
      .expect(201);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'correct-horse-1' })
      .expect(200);

    expect(login.body.token).toEqual(expect.any(String));

    await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'wrong-password' })
      .expect(401);
  });

  it('validates registration input', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'short', name: '' })
      .expect(400);

    expect(response.body.error).toEqual(expect.any(String));
  });

  it('logs out by invalidating the active token', async () => {
    const register = await request(app)
      .post('/api/auth/register')
      .send({ email: 'ada@example.com', password: 'correct-horse-1', name: 'Ada' })
      .expect(201);

    await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${register.body.token}`)
      .expect(200);

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${register.body.token}`)
      .expect(401);
  });
});
