import express from "express";
import * as recycleBinController from "./recycle_bin.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Recycle Bin
 *   description: Management of soft-deleted items
 */

/**
 * @swagger
 * /api/v1/recycle-bin:
 *   get:
 *     summary: Get all soft-deleted items
 *     tags: [Recycle Bin]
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
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [invoice, item, customer, supplier]
 *     responses:
 *       200:
 *         description: List of deleted items fetched successfully
 */
router.get("/", recycleBinController.getRecycleBinItemsController);

/**
 * @swagger
 * /api/v1/recycle-bin/stats:
 *   get:
 *     summary: Get recycle bin counts by entity type
 *     tags: [Recycle Bin]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     responses:
 *       200:
 *         description: Stats fetched successfully
 */

/**
 * @swagger
 * /api/v1/recycle-bin/restore/{id}:
 *   post:
 *     summary: Restore an item from the recycle bin
 *     tags: [Recycle Bin]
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
 *         description: Item restored successfully
 */
router.post("/restore/:id", recycleBinController.restoreItemController);

/**
 * @swagger
 * /api/v1/recycle-bin/purge/{id}:
 *   delete:
 *     summary: Permanently delete an item from the recycle bin
 *     tags: [Recycle Bin]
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
 *         description: Item permanently deleted
 */
router.delete("/purge/:id", recycleBinController.permanentDeleteController);

/**
 * @swagger
 * /api/v1/recycle-bin/bulk-restore:
 *   post:
 *     summary: Restore multiple items from the recycle bin
 *     tags: [Recycle Bin]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Items restored successfully
 */
router.post("/bulk-restore", recycleBinController.bulkRestoreController);

/**
 * @swagger
 * /api/v1/recycle-bin/bulk-purge:
 *   delete:
 *     summary: Permanently delete multiple items from the recycle bin
 *     tags: [Recycle Bin]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Items permanently deleted
 */
router.delete("/bulk-purge", recycleBinController.bulkPurgeController);

export default router;
