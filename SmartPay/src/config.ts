import { Platform } from 'react-native';

/**
 * Environment Configuration for SmartPay Mobile App
 * 
 * IMPORTANT: Update DEV_IP with your computer's network IP address
 * 
 * To find your IP:
 * - Windows: Run `ipconfig` and look for IPv4 Address
 * - Mac/Linux: Run `ifconfig` and look for inet address
 * - Or check your backend startup logs for the Network Access URL
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

// Multiple Development IPs - App will try these in order
const DEV_IPS = [
    '192.168.31.238',   // WiFi IP (Most stable for local network)
    '10.108.194.92',    // Alternative IP
    '10.108.194.66',    // Fallback IP
];

// MANUAL OVERRIDE (Uncomment and add tunnel URL if local connection fails)
// const MANUAL_API_URL = 'https://eager-pets-carry.loca.lt'; // DISABLED - Using local IP
const MANUAL_API_URL = undefined; // Use local IP instead

// Server Port (should match backend PORT in .env)
const PORT = 8001; // Backend is configured to run on port 8001

// Environment detection
const ENV = __DEV__ ? 'development' : 'production';

// ============================================================================
// API CONFIGURATION
// ============================================================================

/**
 * Get the appropriate API base URL based on environment
 */
function getApiBaseUrl(): string {
    let baseUrl: string;

    // Check for manual override first
    if (typeof MANUAL_API_URL !== 'undefined' && MANUAL_API_URL) {
        baseUrl = MANUAL_API_URL;
    } else if (ENV === 'production') {
        // Production URL
        baseUrl = 'https://smartpay.tecxy.in';
    } else {
        // Development - Use first IP from the list
        // The app will automatically try other IPs if connection fails
        const primaryIp = DEV_IPS[0];

        // Special handling for Android Emulator
        // 10.0.2.2 is the special alias to your host loopback interface (localhost)
        // NOTE: If using physical device, use DEV_IPS. We default to DEV_IPS to support both.
        // If you strictly use Emulator and want to avoid IP issues, you can uncomment this:
        // if (Platform.OS === 'android') {
        //     return 'http://10.0.2.2:8001/api';
        // }

        // For iOS Simulator: localhost works
        // For Physical Devices: correct IP is required
        baseUrl = `http://${primaryIp}:${PORT}`;
    }

    // Append /api to match backend route structure
    return `${baseUrl}/api`;
}

export const API_BASE_URL = getApiBaseUrl();

// Alias for compatibility with existing code
export const API_URL = API_BASE_URL;

// ============================================================================
// APP CONFIGURATION
// ============================================================================

export const APP_CONFIG = {
    // API Configuration
    apiBaseUrl: API_BASE_URL,
    apiTimeout: 10000, // 10 seconds - faster failure detection

    // Environment
    environment: ENV,
    isDevelopment: ENV === 'development',
    isProduction: ENV === 'production',

    // Feature Flags
    features: {
        enableLogging: ENV === 'development',
        enableDebugMode: ENV === 'development',
        enableMockData: false,
    },

    // App Information
    appName: 'SmartPay',
    appVersion: '1.0.0',

    // Network Configuration
    networkConfig: {
        devIps: DEV_IPS,        // All available IPs
        primaryIp: DEV_IPS[0],  // Current primary IP
        port: PORT,
    },

    // Payment Configuration
    paymentConfig: {
        merchantVpa: 'smartpay@ybl', // REPLACE WITH YOUR REAL BUSINESS VPA
        merchantName: 'SmartPay Business',
        currency: 'INR',
    }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Log configuration on app startup (development only)
 */
export function logConfiguration(): void {
    if (!APP_CONFIG.features.enableLogging) return;

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📱 SmartPay Mobile App Configuration');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Environment: ${APP_CONFIG.environment}`);
    console.log(`API Base URL: ${APP_CONFIG.apiBaseUrl}`);
    console.log(`Platform: ${Platform.OS}`);
    console.log(`Debug Mode: ${APP_CONFIG.features.enableDebugMode ? 'ON' : 'OFF'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

/**
 * Validate API connectivity
 */
export async function validateApiConnection(): Promise<boolean> {
    try {
        // Health endpoint is at root, not under /api
        const healthUrl = API_BASE_URL.replace('/api', '');
        const response = await fetch(`${healthUrl}/health`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const data = await response.json();
            console.log('✅ API Connection successful:', data);
            return true;
        } else {
            console.error('❌ API Connection failed:', response.status);
            return false;
        }
    } catch (error) {
        console.error('❌ API Connection error:', error);
        console.error('\nPlease check:');
        console.error('1. Backend server is running');
        console.error('2. DEV_IP in config.ts matches your computer\'s IP');
        console.error('3. Both devices are on the same network');
        console.error(`4. Current API URL: ${API_BASE_URL}\n`);
        return false;
    }
}

/**
 * Try all available IPs and return the first working one
 * Useful for automatic IP detection when network changes
 */
export async function findWorkingIp(): Promise<string | null> {
    console.log('🔍 Searching for working backend server...');
    console.log(`Trying ${DEV_IPS.length} IP addresses...`);

    for (const ip of DEV_IPS) {
        const testUrl = `http://${ip}:${PORT}`;
        console.log(`  Testing: ${testUrl}`);

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

            // Health endpoint is at root, not under /api
            const response = await fetch(`${testUrl}/health`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                console.log(`  ✅ Found working server at: ${testUrl}`);
                return ip;
            }
        } catch (error) {
            console.log(`  ❌ Failed: ${ip}`);
        }
    }

    console.log('❌ No working backend server found');
    console.log('Please ensure:');
    console.log('1. Backend is running: cd backend && npm run dev');
    console.log('2. Backend is on port 8001');
    console.log('3. Your device is on the same network');

    return null;
}

// ============================================================================
// EXPORTS
// ============================================================================

// Export available IPs for debugging
export { DEV_IPS, PORT };

export default APP_CONFIG;
