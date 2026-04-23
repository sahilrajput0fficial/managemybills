import express from "express";
import { getStockLedgerController } from "./inventory.controller.js";
import { cacheMiddleware } from "../../middlewares/cache.js";

const inventoryRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Inventory and Stock management
 */

/**
 * @swagger
 * /api/v1/inventory/stock-ledger:
 *   get:
 *     summary: Get stock ledger for items
 *     tags: [Inventory]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: item_id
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
 *         description: Stock ledger fetched successfully
 */
inventoryRouter.get("/stock-ledger", cacheMiddleware(300), getStockLedgerController);

export default inventoryRouter;
