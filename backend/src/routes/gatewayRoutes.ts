import express from 'express';
import gatewayController from '../controllers/gatewayController';

const router = express.Router();

/**
 * Gateway Management Routes
 */

// Get all available gateways
router.get('/gateways', gatewayController.getAvailableGateways);

// Get available gateways for a specific payment method
router.get('/gateways/method/:method', gatewayController.getGatewaysForMethod);

// Set active gateway
router.post('/gateways/set-active', gatewayController.setActiveGateway);

// Health check for all gateways
router.get('/gateways/health', gatewayController.healthCheckGateways);

// Toggle fallback mode
router.post('/gateways/toggle-fallback', gatewayController.toggleFallback);

// Generate payment link
router.post('/gateways/generate-link', gatewayController.generatePaymentLink);

export default router;
