# CareerAI Linux Deployment Guide

This document is the production deployment runbook for CareerAI. It also explains the local development startup modes, because running only the frontend is a common source of `/api/* ECONNREFUSED` errors.

## Quick Answer

- Local frontend URL: `http://localhost:5173/`
- Local backend URL: `http://localhost:3001/`
- Admin page: `/admin`
- Health check: `/api/health`
- Production entrypoint: `node server/server.js`
- Production frontend: built files in `dist/`, served by the Node server and normally fronted by nginx

Do not use `pnpm dev` alone when testing full features. It starts only Vite. API calls such as `/api/profile`, `/api/chat`, and `/api/auth/me` still need the backend on port `3001`.

## Local Development

### Option A: Run both frontend and backend

Use this when you want to browse `http://localhost:5173/` and let Vite proxy `/api` to the backend.

```bash
pnpm run start:all
```

Or run two terminals:

```bash
pnpm run server
```

```bash
pnpm dev
```

Expected local URLs:

```text
Frontend: http://localhost:5173/
Backend:  http://localhost:3001/api/health
Admin:    http://localhost:5173/admin
```

### Option B: Run backend only

In development mode the backend also mounts Vite middleware, so this can serve the full app from port `3001`:

```bash
pnpm run server
```

Open:

```text
http://localhost:3001/
http://localhost:3001/admin
```

### Common Local Error

If you run only:

```bash
pnpm dev
```

and see:

```text
[vite] http proxy error: /api/profile
AggregateError [ECONNREFUSED]
```

the backend is not running. Start it with `pnpm run server`, or use `pnpm run start:all`.

## Production Architecture

Production uses one Node process:

```text
nginx :80/:443
  -> static SPA files from /var/www/careerai/dist
  -> /api/* proxied to 127.0.0.1:3001
Node server on 3001
  -> Express API
  -> DeepSeek streaming LLM endpoints
  -> SQLite auth/admin store
```

The Node server also serves `dist` directly in `NODE_ENV=production`, but nginx is recommended for TLS, buffering control, upload limits, and stable public routing.

## Server Requirements

Recommended OS:

```text
Ubuntu 22.04 or 24.04
```

Required runtime:

```text
Node.js 22+ or 24+
pnpm 8+
nginx
systemd
```

Node 22+ is required because the admin/auth store uses `node:sqlite`.

Install base packages:

```bash
sudo apt update
sudo apt install -y nginx git ca-certificates curl
```

Install Node.js 22+ or 24+ using your preferred method, then verify:

```bash
node -v
```

Enable pnpm:

```bash
corepack enable
corepack prepare pnpm@8 --activate
pnpm -v
```

Create the app user and persistent data directory:

```bash
sudo useradd --system --home /var/www/careerai --shell /usr/sbin/nologin careerai || true
sudo mkdir -p /var/www/careerai /var/lib/careerai
sudo chown -R careerai:careerai /var/www/careerai /var/lib/careerai
```

## Upload Or Clone The Project

Put the repo at:

```bash
/var/www/careerai
```

Example:

```bash
cd /var/www
sudo git clone <your-repo-url> careerai
sudo chown -R careerai:careerai /var/www/careerai
cd /var/www/careerai
```

Install dependencies:

```bash
pnpm install --frozen-lockfile
```

## Configure Production Environment

Create the production `.env`:

```bash
cp .env.production.example .env
```

Edit `.env`:

```env
NODE_ENV=production
PORT=3001
AUTH_DB_PATH=/var/lib/careerai/auth.sqlite

DEEPSEEK_PROVIDER=deepseek
DEEPSEEK_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_API_KEY=your_real_deepseek_key

ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=replace_with_a_strong_password
ADMIN_NAME=Admin

ALLOWED_ORIGINS=https://your-domain.com

SESSION_TTL_HOURS=24
SESSION_MAX_COUNT=1000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CHAT_RATE_LIMIT_MAX=10
```

Important notes:

- `DEEPSEEK_API_KEY` must be a real DeepSeek official key.
- `ALLOWED_ORIGINS` must match the public domain exactly, including `https://`.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` are used to create or refresh the admin account on startup.
- Do not commit `.env`.

Lock down the `.env` file:

```bash
sudo chown careerai:careerai .env
sudo chmod 600 .env
```

## Build

```bash
pnpm run build
sudo chown -R careerai:careerai /var/www/careerai
```

Before deploying, these checks should pass locally or on the server:

```bash
node ./node_modules/typescript/bin/tsc --noEmit
pnpm run build
```

Optional focused tests for admin/auth:

```bash
node ./node_modules/vitest/vitest.mjs run test/api/auth.test.ts test/api/admin.test.ts test/components/App.admin-routing.test.tsx test/components/AuthModal.test.tsx test/components/AdminPage.test.tsx
```

## Install The systemd Service

The repo includes:

```text
deploy/careerai.service
```

Install it:

```bash
sudo cp deploy/careerai.service /etc/systemd/system/careerai.service
sudo systemctl daemon-reload
sudo systemctl enable --now careerai
```

Check status:

```bash
sudo systemctl status careerai
```

Check logs:

```bash
journalctl -u careerai -f
```

Health check:

```bash
curl http://127.0.0.1:3001/api/health
```

Expected response:

```json
{"ok":true,"timestamp":...}
```

## Configure nginx

The repo includes:

```text
deploy/nginx.careerai.conf
```

Install it:

```bash
sudo cp deploy/nginx.careerai.conf /etc/nginx/sites-available/careerai
sudo ln -sf /etc/nginx/sites-available/careerai /etc/nginx/sites-enabled/careerai
```

Edit:

```bash
sudo nano /etc/nginx/sites-available/careerai
```

Set:

```nginx
server_name your-domain.com;
root /var/www/careerai/dist;
```

Validate and reload:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Recommended HTTPS setup:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

After HTTPS is enabled, make sure `.env` has:

```env
ALLOWED_ORIGINS=https://your-domain.com
```

Then restart:

```bash
sudo systemctl restart careerai
```

## Post-Deploy Verification

Run these checks from the server:

```bash
curl http://127.0.0.1:3001/api/health
curl https://your-domain.com/api/health
```

Open in a browser:

```text
https://your-domain.com/
https://your-domain.com/admin
```

Admin login:

```text
Email:    ADMIN_EMAIL from .env
Password: ADMIN_PASSWORD from .env
```

LLM check:

- Open the career chat page.
- Send a short message.
- Confirm the response streams back.

Resume check:

- Open `/resume/diagnose`.
- Upload a DOCX or PDF under 10 MB.
- Paste a JD longer than 50 characters.
- Confirm diagnosis starts and streams or displays results.

## Updating An Existing Deployment

```bash
cd /var/www/careerai
git pull
pnpm install --frozen-lockfile
node ./node_modules/typescript/bin/tsc --noEmit
pnpm run build
sudo chown -R careerai:careerai /var/www/careerai
sudo systemctl restart careerai
sudo nginx -t
sudo systemctl reload nginx
```

Verify:

```bash
curl http://127.0.0.1:3001/api/health
curl https://your-domain.com/api/health
journalctl -u careerai -n 100 --no-pager
```

## Troubleshooting

### `/api/profile` or `/api/auth/me` returns ECONNREFUSED locally

Cause: frontend is running, backend is not.

Fix:

```bash
pnpm run server
```

or:

```bash
pnpm run start:all
```

### `/admin` opens but login fails

Check backend logs:

```bash
journalctl -u careerai -n 100 --no-pager
```

Check `.env`:

```env
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
AUTH_DB_PATH=/var/lib/careerai/auth.sqlite
```

Restart after changing admin credentials:

```bash
sudo systemctl restart careerai
```

### API works on `127.0.0.1:3001` but not through domain

Check nginx:

```bash
sudo nginx -t
sudo systemctl status nginx
```

Check proxy config is installed:

```bash
ls -l /etc/nginx/sites-enabled/careerai
```

### Browser shows CORS error

Check `ALLOWED_ORIGINS` in `.env`.

It must match the public origin:

```env
ALLOWED_ORIGINS=https://your-domain.com
```

Restart backend:

```bash
sudo systemctl restart careerai
```

### Chat or resume diagnosis does not stream

Check DeepSeek variables:

```env
DEEPSEEK_PROVIDER=deepseek
DEEPSEEK_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_API_KEY=...
```

Check logs:

```bash
journalctl -u careerai -f
```

The nginx config disables buffering for:

```text
/api/chat
/api/resume/diagnose
```

If streaming still stalls behind another proxy or CDN, disable response buffering there too.

### File upload fails

Limits:

- nginx `client_max_body_size 10m`
- backend multer file size limit 10 MB

Supported resume upload formats are DOCX and PDF.

