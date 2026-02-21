/**
 * Payment Security Middleware
 * Handles rate limiting, fraud detection, and security checks
 */

import { Request, Response, NextFunction } from 'express';

// Store for rate limiting (in production, use Redis)
const requestStore: Map<string, { count: number; resetTime: number }> = new Map();
const failedAttempts: Map<string, { count: number; lockUntil: number }> = new Map();

/**
 * Rate limiting middleware
 * Limits requests per IP address
 */
export function rateLimiter(maxRequests: number = 10, windowMs: number = 60000) {
    return (req: Request, res: Response, next: NextFunction) => {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();

        const clientData = requestStore.get(clientIp);

        if (!clientData || now > clientData.resetTime) {
            // Reset or create new entry
            requestStore.set(clientIp, {
                count: 1,
                resetTime: now + windowMs
            });
            return next();
        }

        if (clientData.count >= maxRequests) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again later.',
                retryAfter: Math.ceil((clientData.resetTime - now) / 1000)
            });
        }

        clientData.count++;
        return next();
    };
}

/**
 * Payment amount validation middleware
 */
export function validatePaymentAmount(req: Request, res: Response, next: NextFunction) {
    const { amount } = req.body;

    if (!amount || isNaN(amount)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid amount'
        });
    }

    const numAmount = Number(amount);

    if (numAmount <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Amount must be greater than 0'
        });
    }

    if (numAmount > 100000) {
        return res.status(400).json({
            success: false,
            message: 'Amount cannot exceed ₹1,00,000 per transaction'
        });
    }

    next();
}

/**
 * Fraud detection middleware
 * Checks for suspicious patterns
 */
export function fraudDetection(req: Request, res: Response, next: NextFunction) {
    const { amount, userId } = req.body;
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    // Check for suspicious amount patterns
    if (amount && Number(amount) > 50000) {
        console.warn(`High value transaction detected: ₹${amount} from user ${userId} at ${clientIp}`);
        // In production, you might want to require additional verification
    }

    // Check for rapid successive transactions
    const userKey = `user_${userId}`;
    const lastTransaction = requestStore.get(userKey);
    const now = Date.now();

    if (lastTransaction && (now - lastTransaction.resetTime) < 5000) {
        console.warn(`Rapid transaction detected from user ${userId}`);
        // Could implement additional checks here
    }

    requestStore.set(userKey, { count: 1, resetTime: now });

    next();
}

/**
 * Failed payment tracking
 * Locks account after too many failed attempts
 */
export function trackFailedPayments(userId: number, success: boolean) {
    const userKey = `failed_${userId}`;
    const now = Date.now();

    if (success) {
        // Clear failed attempts on success
        failedAttempts.delete(userKey);
        return;
    }

    const attempts = failedAttempts.get(userKey);

    if (!attempts) {
        failedAttempts.set(userKey, {
            count: 1,
            lockUntil: 0
        });
        return;
    }

    attempts.count++;

    // Lock account after 5 failed attempts for 15 minutes
    if (attempts.count >= 5) {
        attempts.lockUntil = now + (15 * 60 * 1000);
        console.warn(`User ${userId} locked due to ${attempts.count} failed payment attempts`);
    }
}

/**
 * Check if user is locked
 */
export function checkUserLock(req: Request, res: Response, next: NextFunction) {
    const { userId } = req.body;
    const userKey = `failed_${userId}`;
    const attempts = failedAttempts.get(userKey);
    const now = Date.now();

    if (attempts && attempts.lockUntil > now) {
        const remainingTime = Math.ceil((attempts.lockUntil - now) / 1000 / 60);
        return res.status(403).json({
            success: false,
            message: `Account temporarily locked due to multiple failed attempts. Try again in ${remainingTime} minutes.`
        });
    }

    // Clear lock if time has passed
    if (attempts && attempts.lockUntil <= now) {
        failedAttempts.delete(userKey);
    }

    next();
}

/**
 * Sanitize input middleware
 */
export function sanitizeInput(req: Request, res: Response, next: NextFunction) {
    const sanitize = (obj: any): any => {
        if (typeof obj === 'string') {
            return obj.trim().replace(/[<>]/g, '');
        }
        if (typeof obj === 'object' && obj !== null) {
            for (const key in obj) {
                obj[key] = sanitize(obj[key]);
            }
        }
        return obj;
    };

    req.body = sanitize(req.body);
    req.query = sanitize(req.query);

    next();
}

/**
 * Log payment activity
 */
export function logPaymentActivity(req: Request, res: Response, next: NextFunction) {
    const { userId, amount, method } = req.body;
    const clientIp = req.ip || req.socket.remoteAddress;
    const timestamp = new Date().toISOString();

    console.log(`[${timestamp}] Payment Activity: User ${userId} | Amount: ₹${amount} | Method: ${method} | IP: ${clientIp}`);

    next();
}

/**
 * Verify transaction ownership
 */
export async function verifyTransactionOwnership(req: Request, res: Response, next: NextFunction) {
    // This would check if the user owns the transaction they're trying to access
    // Implementation depends on your authentication system
    next();
}

/**
 * Payment webhook verification
 */
export function verifyWebhookSignature(req: Request, res: Response, next: NextFunction) {
    const signature = req.headers['x-webhook-signature'] as string;

    if (!signature) {
        return res.status(401).json({
            success: false,
            message: 'Missing webhook signature'
        });
    }

    // Verify signature (implementation depends on payment gateway)
    // For now, we'll just check if it exists

    next();
}

/**
 * CORS for payment endpoints
 */
export function paymentCors(req: Request, res: Response, next: NextFunction) {
    res.header('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }

    next();
}

export default {
    rateLimiter,
    validatePaymentAmount,
    fraudDetection,
    trackFailedPayments,
    checkUserLock,
    sanitizeInput,
    logPaymentActivity,
    verifyTransactionOwnership,
    verifyWebhookSignature,
    paymentCors
};
