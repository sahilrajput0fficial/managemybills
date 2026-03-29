import * as invoiceService from './invoices.services.js';

export const addInvoiceController = async (req, res) => {
    try {
        const invoiceData = {
            ...req.body,
            company_id: req.user.companyId || req.body.company_id,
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
        const companyId = req.user.companyId || req.query.companyId;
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
