import express from "express";
import * as accountController from "./accounts.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: Financial Accounts management
 */

/**
 * @swagger
 * /api/v1/accounts/create:
 *   post:
 *     summary: Create a new account
 *     tags: [Accounts]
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
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *                 example: Cash Account
 *               type:
 *                 type: string
 *                 example: Cash
 *               balance:
 *                 type: number
 *                 example: 0
 *     responses:
 *       201:
 *         description: Account created successfully
 */
router.post("/create", accountController.createAccount);

/**
 * @swagger
 * /api/v1/accounts/get:
 *   get:
 *     summary: Get all accounts
 *     tags: [Accounts]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     responses:
 *       200:
 *         description: Accounts fetched successfully
 */
router.get("/get", accountController.getAccounts);

/**
 * @swagger
 * /api/v1/accounts/get/{id}:
 *   get:
 *     summary: Get account by ID
 *     tags: [Accounts]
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
 *         description: Account details
 */
router.get("/get/:id", accountController.getAccountById);

/**
 * @swagger
 * /api/v1/accounts/{id}:
 *   patch:
 *     summary: Update account by ID
 *     tags: [Accounts]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *               balance:
 *                 type: number
 *     responses:
 *       200:
 *         description: Account updated successfully
 */
router.patch("/:id", accountController.updateAccount);

/**
 * @swagger
 * /api/v1/accounts/{id}:
 *   delete:
 *     summary: Delete account by ID
 *     tags: [Accounts]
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
 *         description: Account deleted successfully
 */
router.delete("/:id", accountController.deleteAccount);

export default router;
