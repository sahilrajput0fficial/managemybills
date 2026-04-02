import express from 'express';
import * as purchaseController from './purchase_returns.controller.js';

const router = express.Router();

router.post('/', purchaseController.addPurchaseReturnController);
router.get('/', purchaseController.getPurchaseReturnsController);

export default router;
