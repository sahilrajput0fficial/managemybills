import express from 'express';
import * as purchaseController from './purchase_orders.controller.js';

const router = express.Router();

router.post('/', purchaseController.addPurchaseOrderController);
router.get('/', purchaseController.getPurchaseOrdersController);

export default router;
