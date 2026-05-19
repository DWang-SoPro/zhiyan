import { spawn } from 'node:child_process';

const children = [];
let shuttingDown = false;

const start = (name, args) => {
  const child = spawn(process.execPath, args, {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
    windowsHide: true,
  });

  children.push(child);

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;

    shuttingDown = true;
    console.error(`[e2e-webserver] ${name} exited early`, { code, signal });
    stopChildren();
    process.exit(code ?? 1);
  });
};

const stopChildren = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
};

process.on('SIGINT', () => {
  shuttingDown = true;
  stopChildren();
  process.exit(130);
});

process.on('SIGTERM', () => {
  shuttingDown = true;
  stopChildren();
  process.exit(143);
});

start('api', ['server/server.js']);
start('vite', ['./node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5173']);
