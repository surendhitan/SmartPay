const jwt = require('jsonwebtoken');

/**
 * JWT Utilities for Token Generation and Verification
 */

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d'; // 30 days - long duration for better UX

export interface TokenPayload {
    userId: number;
    email: string;
    role: 'user' | 'admin';
}

/**
 * Generate JWT token
 */
export const generateToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): TokenPayload | null => {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
        return decoded;
    } catch (error) {
        console.error('Token verification failed:', error);
        return null;
    }
};

/**
 * Decode token without verification (for debugging)
 */
export const decodeToken = (token: string): any => {
    try {
        return jwt.decode(token);
    } catch (error) {
        console.error('Token decode failed:', error);
        return null;
    }
};

export default {
    generateToken,
    verifyToken,
    decodeToken
};
