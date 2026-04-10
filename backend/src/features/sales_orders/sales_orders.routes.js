import express from 'express';
import * as salesOrderController from './sales_orders.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Sales Orders
 *   description: Sales Orders management
 */

/**
 * @swagger
 * /api/v1/sales_orders:
 *   post:
 *     summary: Create a new sales order
 *     tags: [Sales Orders]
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
 *               - order_date
 *               - items
 *             properties:
 *               customer_id:
 *                 type: string
 *                 format: uuid
 *               order_number:
 *                 type: string
 *               order_date:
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
 *         description: Sales order created successfully
 */
router.post('/', salesOrderController.addSalesOrderController);

/**
 * @swagger
 * /api/v1/sales_orders/get:
 *   get:
 *     summary: Get all sales orders
 *     tags: [Sales Orders]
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
 *         description: List of sales orders fetched successfully
 */
router.get('/get', salesOrderController.getSalesOrdersController);

export default router;
