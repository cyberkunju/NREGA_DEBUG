// PM2 Ecosystem Configuration for MGNREGA Backend API
// This file configures PM2 process manager for the backend API

module.exports = {
  apps: [{
    name: 'mgnrega-api',
    script: './server.js',
    cwd: '/opt/mgnrega-api',
    instances: 1,
    exec_mode: 'fork',
    
    // Environment variables
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    
    // Logging
    error_file: '/var/log/mgnrega/api-error.log',
    out_file: '/var/log/mgnrega/api-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Auto-restart configuration
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '500M',
    
    // Graceful shutdown
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
    
    // Watch and reload (disabled in production)
    watch: false,
    ignore_watch: ['node_modules', 'logs', '*.log'],
    
    // Advanced features
    exp_backoff_restart_delay: 100
  }]
};
