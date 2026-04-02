import express from 'express';
import * as salesReturnController from './sales_returns.controller.js';

const router = express.Router();

router.post('/', salesReturnController.addSalesReturnController);
router.get('/get', salesReturnController.getSalesReturnsController);

export default router;
