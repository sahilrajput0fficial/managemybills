import express from 'express';
import * as purchaseController from './purchase_returns.controller.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Purchase Returns
 *   description: Purchase Returns management
 */

/**
 * @swagger
 * /api/v1/purchase_returns:
 *   post:
 *     summary: Create a new purchase return
 *     tags: [Purchase Returns]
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
 *               - return_date
 *               - items
 *             properties:
 *               supplier_id:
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
 *         description: Purchase return created successfully
 */
router.post('/', purchaseController.addPurchaseReturnController);

/**
 * @swagger
 * /api/v1/purchase_returns:
 *   get:
 *     summary: Get all purchase returns
 *     tags: [Purchase Returns]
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
 *         description: List of purchase returns fetched successfully
 */
router.get('/', purchaseController.getPurchaseReturnsController);

export default router;
