// PM2 Ecosystem Configuration for SmartPay Production
// File: ecosystem.config.js

module.exports = {
    apps: [
        {
            name: 'smartpay-backend',
            script: './dist/index.js',
            cwd: '/var/www/smartpay/backend',
            instances: 2, // Use 2 instances for load balancing
            exec_mode: 'cluster',

            // Environment variables
            env_production: {
                NODE_ENV: 'production',
                PORT: 3000,
            },

            // Logging
            error_file: '/var/log/smartpay/pm2-error.log',
            out_file: '/var/log/smartpay/pm2-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,

            // Auto restart configuration
            autorestart: true,
            max_restarts: 10,
            min_uptime: '10s',
            max_memory_restart: '500M',

            // Watch for file changes (disable in production)
            watch: false,
            ignore_watch: ['node_modules', 'logs', '.git'],

            // Graceful shutdown
            kill_timeout: 5000,
            wait_ready: true,
            listen_timeout: 10000,

            // Cron restart (optional - restart every day at 3 AM)
            cron_restart: '0 3 * * *',

            // Source map support
            source_map_support: true,

            // Instance variables
            instance_var: 'INSTANCE_ID',
        },
    ],

    deploy: {
        production: {
            user: 'deploy',
            host: 'smartpay.tecxy.in',
            ref: 'origin/main',
            repo: 'git@github.com:your-username/smartpay.git',
            path: '/var/www/smartpay',
            'post-deploy': 'cd backend && npm install && npm run build && pm2 reload ecosystem.config.js --env production',
            'pre-setup': '',
        },
    },
};
