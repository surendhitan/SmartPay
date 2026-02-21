import { Request, Response } from 'express';
import { multiGatewayManager, GatewayType, PaymentMethod } from '../services/multiGatewayManager';

/**
 * Get available payment gateways
 */
export const getAvailableGateways = async (req: Request, res: Response) => {
    try {
        const stats = multiGatewayManager.getGatewayStats();

        res.json({
            success: true,
            gateways: {
                total: stats.total,
                active: stats.active,
                available: stats.available,
                fallbackEnabled: stats.fallbackEnabled
            }
        });
    } catch (error: any) {
        console.error('Get gateways error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch gateways'
        });
    }
};

/**
 * Get available gateways for a specific payment method
 */
export const getGatewaysForMethod = async (req: Request, res: Response) => {
    try {
        const { method } = req.params;

        if (!Object.values(PaymentMethod).includes(method as PaymentMethod)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        const gateways = multiGatewayManager.getAvailableGateways(method as PaymentMethod);

        res.json({
            success: true,
            method,
            gateways
        });
    } catch (error: any) {
        console.error('Get gateways for method error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch gateways'
        });
    }
};

/**
 * Set active payment gateway
 */
export const setActiveGateway = async (req: Request, res: Response) => {
    try {
        const { gateway } = req.body;

        if (!Object.values(GatewayType).includes(gateway as GatewayType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid gateway type'
            });
        }

        multiGatewayManager.setActiveGateway(gateway as GatewayType);

        res.json({
            success: true,
            message: `Active gateway set to ${gateway}`,
            activeGateway: gateway
        });
    } catch (error: any) {
        console.error('Set active gateway error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to set active gateway'
        });
    }
};

/**
 * Health check for all gateways
 */
export const healthCheckGateways = async (req: Request, res: Response) => {
    try {
        const healthStatus = await multiGatewayManager.healthCheckAll();

        const allHealthy = Object.values(healthStatus).every(status => status === true);

        res.json({
            success: true,
            healthy: allHealthy,
            gateways: healthStatus
        });
    } catch (error: any) {
        console.error('Gateway health check error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Health check failed'
        });
    }
};

/**
 * Toggle fallback mode
 */
export const toggleFallback = async (req: Request, res: Response) => {
    try {
        const { enabled } = req.body;

        if (typeof enabled !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'enabled must be a boolean value'
            });
        }

        multiGatewayManager.setFallbackEnabled(enabled);

        res.json({
            success: true,
            message: `Fallback ${enabled ? 'enabled' : 'disabled'}`,
            fallbackEnabled: enabled
        });
    } catch (error: any) {
        console.error('Toggle fallback error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to toggle fallback'
        });
    }
};

/**
 * Generate payment link with specific gateway
 */
export const generatePaymentLink = async (req: Request, res: Response) => {
    try {
        const { userId, amount, method, gateway, email, phone, description } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount'
            });
        }

        const paymentRequest = {
            userId: userId || 0,
            amount: Number(amount),
            currency: 'INR',
            method: method || PaymentMethod.UPI,
            metadata: {
                email,
                phone,
                description: description || 'Payment to SmartPay'
            }
        };

        const gatewayType = gateway ? (gateway as GatewayType) : undefined;
        const paymentLink = await multiGatewayManager.generatePaymentLink(
            paymentRequest,
            gatewayType
        );

        res.json({
            success: true,
            paymentLink,
            gateway: gatewayType || multiGatewayManager.getActiveGateway()
        });
    } catch (error: any) {
        console.error('Generate payment link error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate payment link'
        });
    }
};

export default {
    getAvailableGateways,
    getGatewaysForMethod,
    setActiveGateway,
    healthCheckGateways,
    toggleFallback,
    generatePaymentLink
};
