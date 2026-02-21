/**
 * Environment Variable Validation
 * Validates that all required environment variables are set before the app starts
 */

interface RequiredEnvVars {
    PORT: string;
    DB_HOST: string;
    DB_USER: string;
    DB_NAME: string;
    JWT_SECRET: string;
}

interface OptionalEnvVars {
    DB_PASSWORD?: string;
    TWILIO_ACCOUNT_SID?: string;
    TWILIO_AUTH_TOKEN?: string;
    TWILIO_PHONE_NUMBER?: string;
    MSG91_AUTH_KEY?: string;
    MSG91_TEMPLATE_ID?: string;
}

export function validateEnvironment(): void {
    const requiredVars: (keyof RequiredEnvVars)[] = [
        'PORT',
        'DB_HOST',
        'DB_USER',
        'DB_NAME',
        'JWT_SECRET'
    ];

    const missing: string[] = [];
    const warnings: string[] = [];

    // Check required variables
    for (const varName of requiredVars) {
        if (!process.env[varName]) {
            missing.push(varName);
        }
    }

    // Check for weak JWT secret
    if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
        warnings.push('JWT_SECRET is too short. Use at least 32 characters for production.');
    }

    if (process.env.JWT_SECRET && process.env.JWT_SECRET.includes('your_super_secret')) {
        warnings.push('JWT_SECRET appears to be a default value. Generate a strong random secret for production.');
    }

    // Check database password (only warn in production)
    if (!process.env.DB_PASSWORD && process.env.NODE_ENV === 'production') {
        warnings.push('DB_PASSWORD is empty. Required for production.');
    }

    // Report errors
    if (missing.length > 0) {
        console.error('\n❌ ENVIRONMENT VALIDATION FAILED\n');
        console.error('Missing required environment variables:');
        missing.forEach(varName => {
            console.error(`  - ${varName}`);
        });
        console.error('\nPlease set these variables in your .env file\n');
        process.exit(1);
    }

    // Report warnings
    if (warnings.length > 0) {
        console.warn('\n⚠️  ENVIRONMENT WARNINGS\n');
        warnings.forEach(warning => {
            console.warn(`  - ${warning}`);
        });
        console.warn('');
    }

    // Success message
    console.log('✅ Environment variables validated successfully\n');
}

export function getEnvVar(key: string, defaultValue?: string): string {
    const value = process.env[key];
    if (!value && !defaultValue) {
        throw new Error(`Environment variable ${key} is not set and no default value provided`);
    }
    return value || defaultValue || '';
}

export function getEnvVarAsNumber(key: string, defaultValue?: number): number {
    const value = process.env[key];
    if (!value && defaultValue === undefined) {
        throw new Error(`Environment variable ${key} is not set and no default value provided`);
    }
    return value ? parseInt(value, 10) : (defaultValue || 0);
}

export function isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
}

export function isDevelopment(): boolean {
    return process.env.NODE_ENV !== 'production';
}
