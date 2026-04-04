import * as invoiceService from './invoices.services.js';

export const addInvoiceController = async (req, res) => {
    try {
        const invoiceData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await invoiceService.addInvoice(invoiceData);
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error creating invoice' });
    }
};

export const getInvoicesController = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { page = 1, limit = 10, search = '', partyId = '' } = req.query;
        if (!companyId) {
            return res.status(400).json({ message: 'Company ID is required' });
        }
        const result = await invoiceService.getInvoices(companyId, parseInt(page), parseInt(limit), search, partyId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error fetching invoices' });
    }
};

export const getInvoiceByIdController = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await invoiceService.getInvoiceById(id);
        if (!result) return res.status(404).json({ message: 'Invoice not found' });
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error fetching invoice' });
    }
};

export const updateInvoiceController = async (req, res) => {
    try {
        const { id } = req.params;
        const invoiceData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        await invoiceService.updateInvoice(id, invoiceData);
        res.json({ message: 'Invoice updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error updating invoice' });
    }
};

export const cancelInvoiceController = async (req, res) => {
    try {
        const { id } = req.params;
        await invoiceService.cancelInvoice(id, req.user.id);
        res.json({ message: 'Invoice cancelled successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error cancelling invoice' });
    }
};

export const softDeleteInvoiceController = async (req, res) => {
    try {
        const { id } = req.params;
        await invoiceService.softDeleteInvoice(id, req.currentCompanyId, req.user.id);
        res.json({ message: 'Invoice moved to recycle bin' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error deleting invoice' });
    }
};
