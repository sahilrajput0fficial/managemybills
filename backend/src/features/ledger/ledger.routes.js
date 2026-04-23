import express from "express";
import * as ledgerController from "./ledger.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Ledger
 *   description: Ledger management
 */

/**
 * @swagger
 * /api/v1/ledger:
 *   get:
 *     summary: Get ledger entries
 *     tags: [Ledger]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: account_id
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Ledger entries fetched successfully
 */
router.get("/", cacheMiddleware(300), ledgerController.getLedger);

export default router;
