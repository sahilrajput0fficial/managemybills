import express from 'express';
import * as invoiceController from './invoices.controller.js';

const router = express.Router();

router.post('/', invoiceController.addInvoiceController);
router.get('/get', invoiceController.getInvoicesController);
router.get('/:id', invoiceController.getInvoiceByIdController);
router.put('/:id', invoiceController.updateInvoiceController);
router.patch('/:id/cancel', invoiceController.cancelInvoiceController);
router.delete('/:id', invoiceController.softDeleteInvoiceController);

export default router;
