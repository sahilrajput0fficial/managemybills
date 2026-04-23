import express from 'express';
import * as purchaseController from './purchase_bills.controller.js';
import { cacheMiddleware } from "../../middlewares/cache.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Purchase Bills
 *   description: Purchase Bills management
 */

/**
 * @swagger
 * /api/v1/purchase_bills:
 *   post:
 *     summary: Create a new purchase bill
 *     tags: [Purchase Bills]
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
 *               - bill_date
 *               - items
 *             properties:
 *               supplier_id:
 *                 type: string
 *                 format: uuid
 *               bill_number:
 *                 type: string
 *               bill_date:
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
 *         description: Purchase bill created successfully
 */
router.post('/', purchaseController.addPurchaseBillController);

/**
 * @swagger
 * /api/v1/purchase_bills:
 *   get:
 *     summary: Get all purchase bills
 *     tags: [Purchase Bills]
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
 *         description: List of purchase bills fetched successfully
 */
router.get('/', cacheMiddleware(600), purchaseController.getPurchaseBillsController);

/**
 * @swagger
 * /api/v1/purchase_bills/{id}:
 *   get:
 *     summary: Get purchase bill by ID
 *     tags: [Purchase Bills]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Purchase bill details
 */
router.get('/:id', cacheMiddleware(600), purchaseController.getPurchaseBillByIdController);

export default router;
