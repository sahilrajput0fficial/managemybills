import express from 'express';
import * as salesReturnController from './sales_returns.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Sales Returns
 *   description: Sales Returns management
 */

/**
 * @swagger
 * /api/v1/sales_returns:
 *   post:
 *     summary: Create a new sales return
 *     tags: [Sales Returns]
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
 *               - return_date
 *               - items
 *             properties:
 *               customer_id:
 *                 type: string
 *                 format: uuid
 *               return_number:
 *                 type: string
 *               return_date:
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
 *         description: Sales return created successfully
 */
router.post('/', salesReturnController.addSalesReturnController);

/**
 * @swagger
 * /api/v1/sales_returns/get:
 *   get:
 *     summary: Get all sales returns
 *     tags: [Sales Returns]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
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
 *         description: List of sales returns fetched successfully
 */
router.get('/get', salesReturnController.getSalesReturnsController);

export default router;
