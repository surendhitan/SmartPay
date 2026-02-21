/**
 * Encryption Middleware
 * Handles encryption/decryption of API requests and responses
 */

import { Request, Response, NextFunction } from 'express';
import { encrypt, decrypt, createSignature, verifySignature } from '../utils/encryption';

/**
 * Middleware to decrypt incoming request body
 */
export const decryptRequest = (req: Request, res: Response, next: NextFunction) => {
    try {
        // Check if request body is encrypted
        if (req.body && req.body.encrypted) {
            const encryptedData = req.body.encrypted;
            const signature = req.body.signature;

            // Verify signature
            if (signature && !verifySignature(encryptedData, signature)) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid request signature'
                });
            }

            // Decrypt data
            const decryptedData = decrypt(encryptedData);
            req.body = JSON.parse(decryptedData);

            console.log('✅ Request decrypted successfully');
        }

        next();
    } catch (error) {
        console.error('❌ Request decryption error:', error);
        return res.status(400).json({
            success: false,
            message: 'Failed to decrypt request'
        });
    }
};

/**
 * Middleware to encrypt outgoing response
 */
export const encryptResponse = (req: Request, res: Response, next: NextFunction) => {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override json method
    res.json = function (data: any) {
        try {
            // Check if encryption is requested
            const shouldEncrypt = req.headers['x-encrypt-response'] === 'true';

            if (shouldEncrypt && data) {
                const jsonData = JSON.stringify(data);
                const encrypted = encrypt(jsonData);
                const signature = createSignature(encrypted);

                return originalJson({
                    encrypted,
                    signature
                });
            }

            return originalJson(data);
        } catch (error) {
            console.error('❌ Response encryption error:', error);
            return originalJson({
                success: false,
                message: 'Failed to encrypt response'
            });
        }
    };

    next();
};

/**
 * Middleware to encrypt sensitive fields in response
 */
export const encryptSensitiveFields = (fieldsToEncrypt: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const originalJson = res.json.bind(res);

        res.json = function (data: any) {
            try {
                if (data && typeof data === 'object') {
                    const encryptedData = { ...data };

                    // Encrypt specified fields
                    for (const field of fieldsToEncrypt) {
                        if (encryptedData[field]) {
                            encryptedData[field] = encrypt(String(encryptedData[field]));
                        }
                    }

                    return originalJson(encryptedData);
                }

                return originalJson(data);
            } catch (error) {
                console.error('❌ Field encryption error:', error);
                return originalJson(data);
            }
        };

        next();
    };
};

/**
 * Middleware to validate request integrity
 */
export const validateRequestIntegrity = (req: Request, res: Response, next: NextFunction) => {
    try {
        const timestamp = req.headers['x-timestamp'] as string;
        const signature = req.headers['x-signature'] as string;

        if (!timestamp || !signature) {
            return res.status(401).json({
                success: false,
                message: 'Missing security headers'
            });
        }

        // Check timestamp (prevent replay attacks)
        const requestTime = parseInt(timestamp);
        const currentTime = Date.now();
        const timeDiff = currentTime - requestTime;

        // Allow 5 minutes window
        if (timeDiff > 5 * 60 * 1000 || timeDiff < 0) {
            return res.status(401).json({
                success: false,
                message: 'Request expired or invalid timestamp'
            });
        }

        // Verify signature
        const dataToSign = `${timestamp}:${JSON.stringify(req.body)}`;
        if (!verifySignature(dataToSign, signature)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid request signature'
            });
        }

        next();
    } catch (error) {
        console.error('❌ Request validation error:', error);
        return res.status(401).json({
            success: false,
            message: 'Request validation failed'
        });
    }
};

/**
 * Middleware to add security headers
 */
export const addSecurityHeaders = (req: Request, res: Response, next: NextFunction) => {
    // HTTPS enforcement
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');

    // XSS protection
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Content Security Policy
    res.setHeader('Content-Security-Policy', "default-src 'self'");

    // Referrer policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permissions policy
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
};

export default {
    decryptRequest,
    encryptResponse,
    encryptSensitiveFields,
    validateRequestIntegrity,
    addSecurityHeaders
};
