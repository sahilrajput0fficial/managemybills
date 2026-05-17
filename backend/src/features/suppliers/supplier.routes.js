import express from "express";
import { createSupplierController, getSupplierController, softDeleteSupplierController } from "./supplier.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Suppliers
 *   description: Supplier (Party) management
 */

/**
 * @swagger
 * /api/v1/supplier/create:
 *   post:
 *     summary: Create a new supplier
 *     tags: [Suppliers]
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
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               mobile:
 *                 type: string
 *               email:
 *                 type: string
 *               gstType:
 *                 type: string
 *               gstin:
 *                 type: string
 *               pan:
 *                 type: string
 *               billingAddress:
 *                 type: string
 *               shippingAddress:
 *                 type: string
 *               openingBalance:
 *                 type: number
 *               balanceType:
 *                 type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Supplier created successfully
 */
import { requireUnderLimit } from "../../middlewares/subscriptionMiddleware.js";

router.post("/create", requireUnderLimit('suppliers'), createSupplierController);

/**
 * @swagger
 * /api/v1/supplier/get:
 *   get:
 *     summary: Get all suppliers with pagination
 *     tags: [Suppliers]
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
 *         description: Suppliers fetched successfully
 */
router.get("/get", cacheMiddleware(600), getSupplierController);

/**
 * @swagger
 * /api/v1/supplier/{id}:
 *   delete:
 *     summary: Delete a supplier (Soft delete)
 *     tags: [Suppliers]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Supplier deleted successfully
 */
router.delete("/:id", softDeleteSupplierController);

export default router;

