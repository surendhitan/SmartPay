import { Router } from 'express';
import {
    getBillCategories,
    payBill,
    fetchBillDetails,
    getMobileOperators,
    getRechargePlans,
    processMobileRecharge,
    getDTHOperators,
    getDTHPlans,
    processDTHRecharge,
    getElectricityStates,
    getElectricityBoards,
    getFASTagIssuers,
    processFASTagRecharge,
    getBroadbandOperators,
    getBroadbandPlans,
    getWaterBoards,
    getGasProviders
} from '../controllers/billController';

const router = Router();

router.get('/categories', getBillCategories);
router.post('/pay', payBill);
router.get('/fetch-details', fetchBillDetails);

// Mobile Recharge Routes
router.get('/mobile-operators', getMobileOperators);
router.get('/recharge-plans', getRechargePlans);
router.post('/mobile-recharge', processMobileRecharge);

// DTH Recharge Routes
router.get('/dth-operators', getDTHOperators);
router.get('/dth-plans/:operator', getDTHPlans);
router.post('/dth-recharge', processDTHRecharge);

// Electricity Routes
router.get('/electricity-states', getElectricityStates);
router.get('/electricity-boards', getElectricityBoards);

// FASTag Routes
router.get('/fastag-issuers', getFASTagIssuers);
router.post('/fastag-recharge', processFASTagRecharge);

// Broadband Routes
router.get('/broadband-operators', getBroadbandOperators);
router.get('/broadband-plans/:operator', getBroadbandPlans);

// Water Routes
router.get('/water-boards', getWaterBoards);

// Gas Routes
router.get('/gas-providers', getGasProviders);

export default router;

