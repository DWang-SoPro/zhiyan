module.exports = {
  apps: [
    {
      name: 'careerai',
      script: './server/server.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      restart_delay: 2000,
      min_uptime: '10s',
      max_restarts: 5,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
        AUTH_DB_PATH: '/var/lib/careerai/auth.sqlite',
      },
    },
  ],
};
