import express from "express";
import * as ledgerAccountController from "./ledger_account.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Ledger Accounts
 *   description: Ledger Accounts management
 */

/**
 * @swagger
 * /api/v1/ledger-accounts:
 *   get:
 *     summary: Get all ledger accounts
 *     tags: [Ledger Accounts]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     responses:
 *       200:
 *         description: List of ledger accounts fetched successfully
 */
router.get("/", ledgerAccountController.getAllLedgerAccounts);

/**
 * @swagger
 * /api/v1/ledger-accounts/{accountId}:
 *   get:
 *     summary: Get ledger account by ID
 *     tags: [Ledger Accounts]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ledger account details
 */
router.get("/:accountId", ledgerAccountController.getLedgerAccount);

export default router;
