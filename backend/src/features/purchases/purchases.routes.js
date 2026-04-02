import express from 'express';
import * as purchaseController from './purchases.controller.js';

const router = express.Router();

// Purchase Bills
router.post('/bills', purchaseController.addPurchaseBillController);
router.get('/bills', purchaseController.getPurchaseBillsController);
router.get('/bills/:id', purchaseController.getPurchaseBillByIdController);

// Purchase Orders
router.post('/orders', purchaseController.addPurchaseOrderController);
router.get('/orders', purchaseController.getPurchaseOrdersController);

// Purchase Returns (Debit Notes)
router.post('/returns', purchaseController.addPurchaseReturnController);
router.get('/returns', purchaseController.getPurchaseReturnsController);

export default router;
