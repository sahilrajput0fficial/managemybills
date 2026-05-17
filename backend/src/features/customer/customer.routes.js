import express from "express";
import { getCustomerController, createCustomerController, getPartyByIdController, updateCustomerController, softDeletePartyController } from "./customer.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Customers
 *   description: Customer (Party) management
 */

/**
 * @swagger
 * /api/v1/customer/create:
 *   post:
 *     summary: Create a new customer
 *     tags: [Customers]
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
 *               type:
 *                 type: string
 *                 example: Customer
 *               name:
 *                 type: string
 *               status:
 *                 type: string
 *                 example: Active
 *               mobile:
 *                 type: string
 *               email:
 *                 type: string
 *               gstType:
 *                 type: string
 *                 example: Unregistered
 *               gstin:
 *                 type: string
 *               pan:
 *                 type: string
 *               placeOfSupply:
 *                 type: string
 *               paymentTerms:
 *                 type: string
 *               paymentMode:
 *                 type: string
 *               billingAddress:
 *                 type: string
 *               shippingAddress:
 *                 type: string
 *               openingBalance:
 *                 type: number
 *               balanceType:
 *                 type: string
 *                 example: Dr
 *               creditLimit:
 *                 type: number
 *               bankName:
 *                 type: string
 *               accountNo:
 *                 type: string
 *               ifscCode:
 *                 type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Customer created successfully
 *       400:
 *         description: Invalid input
 */
import { requireUnderLimit } from "../../middlewares/subscriptionMiddleware.js";

router.post("/create", requireUnderLimit('customers'), createCustomerController);

/**
 * @swagger
 * /api/v1/customer/get/{id}:
 *   get:
 *     summary: Get customer by ID
 *     tags: [Customers]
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
 *         description: Customer fetched successfully
 *       404:
 *         description: Customer not found
 */
router.get("/get/:id", cacheMiddleware(600), getPartyByIdController);

/**
 * @swagger
 * /api/v1/customer/get:
 *   get:
 *     summary: Get all customers with pagination and search
 *     tags: [Customers]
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
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Customers fetched successfully
 */
router.get("/get", cacheMiddleware(600), getCustomerController);

/**
 * @swagger
 * /api/v1/customer/update/{id}:
 *   put:
 *     summary: Update customer details
 *     tags: [Customers]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               status:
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
 *               placeOfSupply:
 *                 type: string
 *               paymentTerms:
 *                 type: string
 *               paymentMode:
 *                 type: string
 *               billingAddress:
 *                 type: string
 *               shippingAddress:
 *                 type: string
 *               openingBalance:
 *                 type: number
 *               balanceType:
 *                 type: string
 *               creditLimit:
 *                 type: number
 *               bankName:
 *                 type: string
 *               accountNo:
 *                 type: string
 *               ifscCode:
 *                 type: string
 *               remarks:
 *                 type: string
 *     responses:
 *       200:
 *         description: Customer updated successfully
 */
router.put("/update/:id", updateCustomerController);

/**
 * @swagger
 * /api/v1/customer/{id}:
 *   delete:
 *     summary: Delete a customer/supplier (Soft delete)
 *     tags: [Customers]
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
 *         description: Party deleted successfully
 */
router.delete("/:id", softDeletePartyController);

export default router;

