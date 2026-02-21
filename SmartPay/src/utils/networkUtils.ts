/**
 * Network Utilities for SmartPay Mobile App
 * 
 * Provides robust network handling with:
 * - Automatic retry with exponential backoff
 * - IP detection and fallback
 * - Better timeout handling
 * - Detailed error reporting
 */

import { API_BASE_URL, DEV_IPS, PORT } from '../config';

// ============================================================================
// TYPES
// ============================================================================

export interface NetworkError {
    message: string;
    type: 'timeout' | 'network' | 'server' | 'unknown';
    statusCode?: number;
    details?: string;
}

export interface RetryConfig {
    maxRetries: number;
    initialDelay: number;
    maxDelay: number;
    backoffMultiplier: number;
    timeout: number;
}

export interface FetchOptions extends RequestInit {
    timeout?: number;
    retries?: number;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const DEFAULT_RETRY_CONFIG: RetryConfig = {
    maxRetries: 3,
    initialDelay: 500,       // 500ms - faster initial retry
    maxDelay: 5000,          // 5 seconds - reduced max delay
    backoffMultiplier: 2,
    timeout: 10000,          // 10 seconds - reduced timeout
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Sleep for a specified duration
 */
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 */
function getBackoffDelay(attempt: number, config: RetryConfig): number {
    const delay = Math.min(
        config.initialDelay * Math.pow(config.backoffMultiplier, attempt),
        config.maxDelay
    );
    // Add jitter to prevent thundering herd
    return delay + Math.random() * 1000;
}

/**
 * Create a timeout promise
 */
function createTimeout(ms: number): { promise: Promise<never>, cancel: () => void } {
    let timeoutId: NodeJS.Timeout;
    const promise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
            reject(new Error('Request timeout'));
        }, ms);
    });

    return {
        promise,
        cancel: () => clearTimeout(timeoutId)
    };
}

/**
 * Parse error into NetworkError
 */
function parseError(error: any, endpoint?: string): NetworkError {
    console.error('[NetworkUtils] Error:', error);

    if (error.name === 'AbortError' || error.message === 'Request timeout') {
        return {
            type: 'timeout',
            message: 'Request timed out. Please check your connection and try again.',
            details: endpoint ? `Failed to reach: ${endpoint}` : undefined
        };
    }

    if (error.message?.includes('Network request failed') ||
        error.message?.includes('Failed to fetch') ||
        error.message?.includes('fetch failed')) {
        return {
            type: 'network',
            message: 'Network connection failed. Please check your internet connection.',
            details: 'Ensure your device is connected to the same network as the backend server.'
        };
    }

    if (error.statusCode) {
        return {
            type: 'server',
            message: `Server error: ${error.statusCode}`,
            statusCode: error.statusCode,
            details: error.message
        };
    }

    return {
        type: 'unknown',
        message: error.message || 'An unexpected error occurred',
        details: 'Please try again or contact support if the issue persists.'
    };
}

// ============================================================================
// CORE FUNCTIONS
// ============================================================================

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = 10000  // 10 seconds - matches DEFAULT_RETRY_CONFIG
): Promise<Response> {
    const controller = new AbortController();
    const timeout = createTimeout(timeoutMs);

    try {
        const response = await Promise.race([
            fetch(url, {
                ...options,
                signal: controller.signal
            }),
            timeout.promise
        ]);

        timeout.cancel();
        return response;
    } catch (error) {
        timeout.cancel();
        controller.abort();
        throw error;
    }
}

/**
 * Fetch with automatic retry and exponential backoff
 */
export async function fetchWithRetry(
    url: string,
    options: FetchOptions = {},
    config: Partial<RetryConfig> = {}
): Promise<Response> {
    const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
    const { timeout, retries, ...fetchOptions } = options;
    const maxRetries = retries ?? retryConfig.maxRetries;
    const timeoutMs = timeout ?? retryConfig.timeout;

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            console.log(`[NetworkUtils] Attempt ${attempt + 1}/${maxRetries + 1}: ${url}`);

            const response = await fetchWithTimeout(url, fetchOptions, timeoutMs);

            // Success - return response
            if (response.ok || response.status < 500) {
                return response;
            }

            // Server error (5xx) - retry
            lastError = new Error(`Server error: ${response.status}`);
            lastError.statusCode = response.status;

        } catch (error: any) {
            lastError = error;
            console.error(`[NetworkUtils] Attempt ${attempt + 1} failed:`, error.message);
        }

        // Don't retry on last attempt
        if (attempt < maxRetries) {
            const delay = getBackoffDelay(attempt, retryConfig);
            console.log(`[NetworkUtils] Retrying in ${Math.round(delay)}ms...`);
            await sleep(delay);
        }
    }

    // All retries exhausted
    throw lastError;
}

/**
 * Test connection to a specific URL
 */
export async function testConnection(url: string, timeoutMs: number = 5000): Promise<boolean> {
    try {
        const response = await fetchWithTimeout(`${url}/health`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Bypass-Tunnel-Reminder': 'true',
            }
        }, timeoutMs);

        return response.ok;
    } catch (error) {
        return false;
    }
}

/**
 * Find the first working backend IP from the configured list
 */
export async function findWorkingBackend(): Promise<string | null> {
    console.log('[NetworkUtils] Searching for working backend...');

    // First, try the current API_BASE_URL
    console.log(`[NetworkUtils] Testing current: ${API_BASE_URL}`);
    if (await testConnection(API_BASE_URL, 3000)) {
        console.log('[NetworkUtils] ✅ Current API URL is working');
        return API_BASE_URL;
    }

    // Try all configured IPs
    for (const ip of DEV_IPS) {
        const testUrl = `http://${ip}:${PORT}`;
        console.log(`[NetworkUtils] Testing: ${testUrl}`);

        if (await testConnection(testUrl, 3000)) {
            console.log(`[NetworkUtils] ✅ Found working backend: ${testUrl}`);
            return testUrl;
        }
    }

    console.log('[NetworkUtils] ❌ No working backend found');
    return null;
}

/**
 * Make an API request with retry logic
 */
export async function apiRequest<T = any>(
    endpoint: string,
    options: FetchOptions = {},
    config: Partial<RetryConfig> = {}
): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    try {
        const response = await fetchWithRetry(url, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Bypass-Tunnel-Reminder': 'true', // Bypasses localtunnel warning page
                ...options.headers,
            },
            ...options
        }, config);

        // Parse JSON response safely
        const responseText = await response.text();
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error('[NetworkUtils] Failed to parse JSON:', responseText.substring(0, 500));
            throw new Error(`Invalid server response: ${responseText.substring(0, 100)}...`);
        }

        // Handle non-OK responses
        if (!response.ok) {
            const error: any = new Error(data.message || `Request failed with status ${response.status}`);
            error.statusCode = response.status;
            error.data = data;
            throw error;
        }

        return data;

    } catch (error: any) {
        const networkError = parseError(error, url);
        throw networkError;
    }
}

/**
 * Login with automatic retry and better error handling
 */
export async function loginRequest(
    email: string,
    password: string,
    role: 'User' | 'Admin' = 'User'
): Promise<any> {
    const endpoint = role === 'Admin'
        ? '/api/auth/admin/login'
        : '/api/auth/login';

    console.log(`[NetworkUtils] Login attempt for ${role}: ${email}`);

    try {
        const data = await apiRequest(endpoint, {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            retries: 2,  // Retry twice for login
            timeout: 10000  // 10 second timeout - faster failure detection
        });

        console.log('[NetworkUtils] Login successful');
        return data;

    } catch (error: any) {
        console.error('[NetworkUtils] Login failed:', error);
        throw error;
    }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
    fetchWithRetry,
    fetchWithTimeout,
    testConnection,
    findWorkingBackend,
    apiRequest,
    loginRequest,
    parseError
};
