import express from "express";
import * as paymentController from "./payment.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Payments management
 */

/**
 * @swagger
 * /api/v1/payments/get:
 *   get:
 *     summary: Get all payments
 *     tags: [Payments]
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
 *         description: List of payments fetched successfully
 */
router.get("/get", cacheMiddleware(600), paymentController.getPayments);

/**
 * @swagger
 * /api/v1/payments/create:
 *   post:
 *     summary: Create a new payment
 *     tags: [Payments]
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
 *               - amount
 *               - payment_date
 *               - account_id
 *             properties:
 *               amount:
 *                 type: number
 *               payment_date:
 *                 type: string
 *                 format: date
 *               payment_type:
 *                 type: string
 *               account_id:
 *                 type: string
 *                 format: uuid
 *               customer_id:
 *                 type: string
 *                 format: uuid
 *               supplier_id:
 *                 type: string
 *                 format: uuid
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment created successfully
 */
router.post("/create", paymentController.createPayment);

export default router;
