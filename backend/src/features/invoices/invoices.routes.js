import express from 'express';
import * as invoiceController from './invoices.controller.js';

const router = express.Router();

router.post('/', invoiceController.addInvoiceController);
router.get('/get', invoiceController.getInvoicesController);

export default router;
