import express from 'express';
import * as salesEstimateController from './sales_estimates.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Sales Estimates
 *   description: Sales Estimates management
 */

/**
 * @swagger
 * /api/v1/sales_estimates:
 *   post:
 *     summary: Create a new sales estimate
 *     tags: [Sales Estimates]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customer_id
 *               - estimate_date
 *               - items
 *             properties:
 *               customer_id:
 *                 type: string
 *                 format: uuid
 *               estimate_number:
 *                 type: string
 *               estimate_date:
 *                 type: string
 *                 format: date
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     item_id:
 *                       type: string
 *                       format: uuid
 *                     quantity:
 *                       type: number
 *                     price:
 *                       type: number
 *     responses:
 *       200:
 *         description: Sales estimate created successfully
 */
router.post('/', salesEstimateController.addSalesEstimateController);

/**
 * @swagger
 * /api/v1/sales_estimates/get:
 *   get:
 *     summary: Get all sales estimates
 *     tags: [Sales Estimates]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of sales estimates fetched successfully
 */
router.get('/get', salesEstimateController.getSalesEstimatesController);

export default router;
