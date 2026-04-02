import express from 'express';
import * as salesOrderController from './sales_orders.controller.js';

const router = express.Router();

router.post('/', salesOrderController.addSalesOrderController);
router.get('/get', salesOrderController.getSalesOrdersController);

export default router;
