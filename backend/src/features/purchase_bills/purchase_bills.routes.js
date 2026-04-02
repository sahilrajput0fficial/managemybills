import express from 'express';
import * as purchaseController from './purchase_bills.controller.js';

const router = express.Router();

router.post('/', purchaseController.addPurchaseBillController);
router.get('/', purchaseController.getPurchaseBillsController);
router.get('/:id', purchaseController.getPurchaseBillByIdController);

export default router;
