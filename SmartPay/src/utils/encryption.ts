/**
 * Mobile App Encryption Utility
 * Client-side encryption for React Native
 */

import CryptoJS from 'crypto-js';
import * as SecureStore from 'expo-secure-store';

// Encryption configuration
const ALGORITHM = 'AES';
const KEY_SIZE = 256;
const ITERATIONS = 10000;

/**
 * Generate encryption key from password
 */
export function generateKey(password: string, salt: string): string {
    return CryptoJS.PBKDF2(password, salt, {
        keySize: KEY_SIZE / 32,
        iterations: ITERATIONS
    }).toString();
}

/**
 * Generate random salt
 */
export function generateSalt(): string {
    return CryptoJS.lib.WordArray.random(128 / 8).toString();
}

/**
 * Encrypt data using AES
 */
export function encrypt(plaintext: string, encryptionKey?: string): string {
    try {
        const key = encryptionKey || getStoredEncryptionKey();
        const encrypted = CryptoJS.AES.encrypt(plaintext, key);
        return encrypted.toString();
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
}

/**
 * Decrypt data using AES
 */
export function decrypt(encryptedData: string, encryptionKey?: string): string {
    try {
        const key = encryptionKey || getStoredEncryptionKey();
        const decrypted = CryptoJS.AES.decrypt(encryptedData, key);
        return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
}

/**
 * Hash data (one-way)
 */
export function hash(data: string): string {
    return CryptoJS.SHA256(data).toString();
}

/**
 * Create HMAC signature
 */
export function createSignature(data: string, secret: string): string {
    return CryptoJS.HmacSHA256(data, secret).toString();
}

/**
 * Verify HMAC signature
 */
export function verifySignature(data: string, signature: string, secret: string): boolean {
    const expectedSignature = createSignature(data, secret);
    return signature === expectedSignature;
}

/**
 * Store encryption key securely
 */
export async function storeEncryptionKey(key: string): Promise<void> {
    try {
        await SecureStore.setItemAsync('encryption_key', key);
    } catch (error) {
        console.error('Failed to store encryption key:', error);
        throw error;
    }
}

/**
 * Get stored encryption key
 */
export function getStoredEncryptionKey(): string {
    // In production, retrieve from SecureStore
    // For now, use a default key (should be replaced)
    return 'default-encryption-key-change-in-production';
}

/**
 * Encrypt sensitive data before sending to API
 */
export function encryptAPIRequest(data: any): { encrypted: string; signature: string } {
    const jsonData = JSON.stringify(data);
    const encrypted = encrypt(jsonData);
    const signature = createSignature(encrypted, getStoredEncryptionKey());

    return { encrypted, signature };
}

/**
 * Decrypt API response
 */
export function decryptAPIResponse(encryptedData: string, signature: string): any {
    // Verify signature
    if (!verifySignature(encryptedData, signature, getStoredEncryptionKey())) {
        throw new Error('Invalid response signature');
    }

    // Decrypt data
    const decrypted = decrypt(encryptedData);
    return JSON.parse(decrypted);
}

/**
 * Encrypt sensitive fields in an object
 */
export function encryptObject(obj: any, fieldsToEncrypt: string[]): any {
    const encrypted = { ...obj };

    for (const field of fieldsToEncrypt) {
        if (encrypted[field]) {
            encrypted[field] = encrypt(String(encrypted[field]));
        }
    }

    return encrypted;
}

/**
 * Decrypt sensitive fields in an object
 */
export function decryptObject(obj: any, fieldsToDecrypt: string[]): any {
    const decrypted = { ...obj };

    for (const field of fieldsToDecrypt) {
        if (decrypted[field]) {
            try {
                decrypted[field] = decrypt(String(decrypted[field]));
            } catch (error) {
                console.error(`Failed to decrypt field: ${field}`);
            }
        }
    }

    return decrypted;
}

/**
 * Securely store sensitive data
 */
export async function securelyStore(key: string, value: string): Promise<void> {
    try {
        const encrypted = encrypt(value);
        await SecureStore.setItemAsync(key, encrypted);
    } catch (error) {
        console.error('Failed to securely store data:', error);
        throw error;
    }
}

/**
 * Securely retrieve data
 */
export async function securelyRetrieve(key: string): Promise<string | null> {
    try {
        const encrypted = await SecureStore.getItemAsync(key);
        if (!encrypted) return null;

        return decrypt(encrypted);
    } catch (error) {
        console.error('Failed to securely retrieve data:', error);
        return null;
    }
}

/**
 * Securely delete data
 */
export async function securelyDelete(key: string): Promise<void> {
    try {
        await SecureStore.deleteItemAsync(key);
    } catch (error) {
        console.error('Failed to securely delete data:', error);
        throw error;
    }
}

/**
 * Generate secure random token
 */
export function generateSecureToken(length: number = 32): string {
    return CryptoJS.lib.WordArray.random(length).toString();
}

/**
 * Mask sensitive data for display
 */
export function maskData(data: string, visibleChars: number = 4): string {
    if (data.length <= visibleChars) {
        return '*'.repeat(data.length);
    }
    return '*'.repeat(data.length - visibleChars) + data.slice(-visibleChars);
}

/**
 * Encrypt TPIN before sending
 */
export function encryptTPIN(tpin: string): string {
    return hash(tpin); // One-way hash for TPIN
}

/**
 * Create request with timestamp and signature (prevent replay attacks)
 */
export function createSecureRequest(data: any): any {
    const timestamp = Date.now().toString();
    const dataToSign = `${timestamp}:${JSON.stringify(data)}`;
    const signature = createSignature(dataToSign, getStoredEncryptionKey());

    return {
        ...data,
        _timestamp: timestamp,
        _signature: signature
    };
}

export default {
    encrypt,
    decrypt,
    hash,
    createSignature,
    verifySignature,
    storeEncryptionKey,
    getStoredEncryptionKey,
    encryptAPIRequest,
    decryptAPIResponse,
    encryptObject,
    decryptObject,
    securelyStore,
    securelyRetrieve,
    securelyDelete,
    generateSecureToken,
    maskData,
    encryptTPIN,
    createSecureRequest
};
