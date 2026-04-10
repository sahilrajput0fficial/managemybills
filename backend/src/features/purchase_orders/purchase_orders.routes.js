import express from 'express';
import * as purchaseController from './purchase_orders.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Purchase Orders
 *   description: Purchase Orders management
 */

/**
 * @swagger
 * /api/v1/purchase_orders:
 *   post:
 *     summary: Create a new purchase order
 *     tags: [Purchase Orders]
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
 *               - supplier_id
 *               - order_date
 *               - items
 *             properties:
 *               supplier_id:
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
 *         description: Purchase order created successfully
 */
router.post('/', purchaseController.addPurchaseOrderController);

/**
 * @swagger
 * /api/v1/purchase_orders:
 *   get:
 *     summary: Get all purchase orders
 *     tags: [Purchase Orders]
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
 *         description: List of purchase orders fetched successfully
 */
router.get('/', purchaseController.getPurchaseOrdersController);

export default router;
