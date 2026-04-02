import express from 'express';
import * as salesEstimateController from './sales_estimates.controller.js';

const router = express.Router();

router.post('/', salesEstimateController.addSalesEstimateController);
router.get('/get', salesEstimateController.getSalesEstimatesController);

export default router;
