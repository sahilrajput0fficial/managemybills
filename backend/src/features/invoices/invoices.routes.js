import express from 'express';
import * as invoiceController from './invoices.controller.js';


const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Invoices
 *   description: Sales Invoices management
 */

/**
 * @swagger
 * /api/v1/invoices:
 *   post:
 *     summary: Create a new sales invoice
 *     tags: [Invoices]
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
 *               - customer_id
 *               - invoice_date
 *               - items
 *             properties:
 *               customer_id:
 *                 type: string
 *                 format: uuid
 *               invoice_number:
 *                 type: string
 *               invoice_date:
 *                 type: string
 *                 format: date
 *               due_date:
 *                 type: string
 *                 format: date
 *               notes:
 *                 type: string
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
 *                     discount:
 *                       type: number
 *                     gst:
 *                       type: number
 *     responses:
 *       200:
 *         description: Invoice created successfully
 */
import { requireUnderLimit } from '../../middlewares/subscriptionMiddleware.js';

router.post('/', requireUnderLimit('invoices'), invoiceController.addInvoiceController);

/**
 * @swagger
 * /api/v1/invoices/get:
 *   get:
 *     summary: Get all sales invoices
 *     tags: [Invoices]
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
 *         description: List of invoices fetched successfully
 */
router.get('/get', invoiceController.getInvoicesController);

/**
 * @swagger
 * /api/v1/invoices/{id}:
 *   get:
 *     summary: Get sales invoice by ID
 *     tags: [Invoices]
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
 *         description: Invoice details
 */

/**
 * @swagger
 * /api/v1/invoices/{id}/pdf:
 *   get:
 *     summary: Generate PDF for a sales invoice
 *     tags: [Invoices]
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
 *         description: PDF file stream
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/:id/pdf', invoiceController.generateInvoicePDFController);

router.get('/:id', invoiceController.getInvoiceByIdController);


/**
 * @swagger
 * /api/v1/invoices/{id}:
 *   put:
 *     summary: Update a sales invoice
 *     tags: [Invoices]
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
 *               customer_id:
 *                 type: string
 *               invoice_date:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Invoice updated successfully
 */
router.put('/:id', invoiceController.updateInvoiceController);

/**
 * @swagger
 * /api/v1/invoices/{id}/cancel:
 *   patch:
 *     summary: Cancel a sales invoice
 *     tags: [Invoices]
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
 *         description: Invoice cancelled successfully
 */
router.patch('/:id/cancel', invoiceController.cancelInvoiceController);

/**
 * @swagger
 * /api/v1/invoices/{id}:
 *   delete:
 *     summary: Delete a sales invoice (Soft delete)
 *     tags: [Invoices]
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
 *         description: Invoice deleted successfully
 */
router.delete('/:id', invoiceController.softDeleteInvoiceController);

/**
 * @swagger
 * /api/v1/invoices/{id}/invoice_number:
 *   patch:
 *     summary: Update invoice number
 *     tags: [Invoices]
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
 *               invoice_number:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invoice number updated successfully
 */
router.patch('/:id/invoice_number', invoiceController.updateInvoiceNumberController);

/**
 * @swagger
 * /api/v1/invoices/bulk:
 *   post:
 *     summary: Bulk import sales invoices
 *     tags: [Invoices]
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
 *               - invoices
 *             properties:
 *               invoices:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/Invoice'
 *     responses:
 *       200:
 *         description: Bulk import completed
 */
router.post('/bulk', invoiceController.bulkAddInvoicesController);

/**
 * @swagger
 * /api/v1/invoices/bulk-cancel:
 *   post:
 *     summary: Bulk cancel sales invoices
 *     tags: [Invoices]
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
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Bulk cancellation completed
 */
router.post('/bulk-cancel', invoiceController.bulkCancelInvoicesController);

/**
 * @swagger
 * /api/v1/invoices/bulk-delete:
 *   post:
 *     summary: Bulk delete sales invoices
 *     tags: [Invoices]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: body
 *         name: ids
 *         required: true
 *         schema:
 *           type: object
 *           required:
 *             - ids
 *           properties:
 *             ids:
 *               type: array
 *               items:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Bulk deletion completed
 */
router.post('/bulk-delete', invoiceController.bulkSoftDeleteInvoicesController);

export default router;
