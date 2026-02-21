/**
 * End-to-End Encryption Utility
 * Provides encryption/decryption for sensitive data
 */

import crypto from 'crypto';

// Encryption configuration
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64;

/**
 * Generate encryption key from password
 */
export function generateKey(password: string, salt: Buffer): Buffer {
    return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
}

/**
 * Generate random salt
 */
export function generateSalt(): Buffer {
    return crypto.randomBytes(SALT_LENGTH);
}

/**
 * Encrypt data using AES-256-GCM
 */
export function encrypt(plaintext: string, encryptionKey?: string): string {
    try {
        const key = encryptionKey
            ? Buffer.from(encryptionKey, 'hex')
            : Buffer.from(process.env.ENCRYPTION_KEY || generateRandomKey(), 'hex');

        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

        let encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        const authTag = cipher.getAuthTag();

        // Format: iv:authTag:encrypted
        return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
}

/**
 * Decrypt data using AES-256-GCM
 */
export function decrypt(encryptedData: string, encryptionKey?: string): string {
    try {
        const parts = encryptedData.split(':');
        if (parts.length !== 3) {
            throw new Error('Invalid encrypted data format');
        }

        const [ivHex, authTagHex, encrypted] = parts;
        const key = encryptionKey
            ? Buffer.from(encryptionKey, 'hex')
            : Buffer.from(process.env.ENCRYPTION_KEY || generateRandomKey(), 'hex');

        const iv = Buffer.from(ivHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
}

/**
 * Hash sensitive data (one-way)
 */
export function hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Hash password with salt (for TPIN, passwords)
 */
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
    const passwordSalt = salt || crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, passwordSalt, 10000, 64, 'sha512').toString('hex');
    return { hash, salt: passwordSalt };
}

/**
 * Verify hashed password
 */
export function verifyPassword(password: string, hash: string, salt: string): boolean {
    const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    return hash === verifyHash;
}

/**
 * Generate random encryption key
 */
export function generateRandomKey(): string {
    return crypto.randomBytes(KEY_LENGTH).toString('hex');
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
 * Generate RSA key pair for asymmetric encryption
 */
export function generateRSAKeyPair(): { publicKey: string; privateKey: string } {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });

    return { publicKey, privateKey };
}

/**
 * Encrypt with RSA public key
 */
export function encryptWithPublicKey(data: string, publicKey: string): string {
    const buffer = Buffer.from(data, 'utf8');
    const encrypted = crypto.publicEncrypt(publicKey, buffer);
    return encrypted.toString('base64');
}

/**
 * Decrypt with RSA private key
 */
export function decryptWithPrivateKey(encryptedData: string, privateKey: string): string {
    const buffer = Buffer.from(encryptedData, 'base64');
    const decrypted = crypto.privateDecrypt(privateKey, buffer);
    return decrypted.toString('utf8');
}

/**
 * Create HMAC signature for data integrity
 */
export function createSignature(data: string, secret?: string): string {
    const hmacSecret = secret || process.env.HMAC_SECRET || 'default-secret';
    return crypto.createHmac('sha256', hmacSecret).update(data).digest('hex');
}

/**
 * Verify HMAC signature
 */
export function verifySignature(data: string, signature: string, secret?: string): boolean {
    const expectedSignature = createSignature(data, secret);
    return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
    );
}

/**
 * Encrypt card number (PCI DSS compliant masking)
 */
export function encryptCardNumber(cardNumber: string): { encrypted: string; last4: string } {
    const last4 = cardNumber.slice(-4);
    const encrypted = encrypt(cardNumber);
    return { encrypted, last4 };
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
 * Generate secure random token
 */
export function generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
}

/**
 * Encrypt API keys and secrets
 */
export function encryptAPIKey(apiKey: string): string {
    return encrypt(apiKey);
}

/**
 * Decrypt API keys and secrets
 */
export function decryptAPIKey(encryptedKey: string): string {
    return decrypt(encryptedKey);
}

export default {
    encrypt,
    decrypt,
    hash,
    hashPassword,
    verifyPassword,
    generateRandomKey,
    encryptObject,
    decryptObject,
    generateRSAKeyPair,
    encryptWithPublicKey,
    decryptWithPrivateKey,
    createSignature,
    verifySignature,
    encryptCardNumber,
    maskData,
    generateSecureToken,
    encryptAPIKey,
    decryptAPIKey
};
