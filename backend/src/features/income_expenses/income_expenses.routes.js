import express from "express";
import incomeExpensesController from "./income_expenses.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: IncomeExpenses
 *   description: Income and Expenses management
 */

/**
 * @swagger
 * /api/v1/income-expenses:
 *   get:
 *     summary: Get all income and expense entries
 *     tags: [IncomeExpenses]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     responses:
 *       200:
 *         description: List of entries fetched successfully
 */
router.get("/", incomeExpensesController.getAllEntries);

/**
 * @swagger
 * /api/v1/income-expenses/{id}:
 *   get:
 *     summary: Get income/expense entry by ID
 *     tags: [IncomeExpenses]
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
 *         description: Entry details
 */
router.get("/:id", incomeExpensesController.getEntryById);

/**
 * @swagger
 * /api/v1/income-expenses:
 *   post:
 *     summary: Create a new income/expense entry
 *     tags: [IncomeExpenses]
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
 *               - category
 *               - amount
 *               - date
 *               - type
 *             properties:
 *               category:
 *                 type: string
 *               amount:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date
 *               type:
 *                 type: string
 *                 enum: [Income, Expense]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Entry created successfully
 */
router.post("/", incomeExpensesController.createEntry);

/**
 * @swagger
 * /api/v1/income-expenses/{id}:
 *   put:
 *     summary: Update an income/expense entry
 *     tags: [IncomeExpenses]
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
 *               category:
 *                 type: string
 *               amount:
 *                 type: number
 *               date:
 *                 type: string
 *                 format: date
 *               type:
 *                 type: string
 *                 enum: [Income, Expense]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Entry updated successfully
 */
router.put("/:id", incomeExpensesController.updateEntry);

/**
 * @swagger
 * /api/v1/income-expenses/{id}:
 *   delete:
 *     summary: Delete an income/expense entry
 *     tags: [IncomeExpenses]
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
 *         description: Entry deleted successfully
 */
router.delete("/:id", incomeExpensesController.deleteEntry);

export default router;
