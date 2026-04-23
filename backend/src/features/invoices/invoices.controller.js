import * as invoiceService from './invoices.services.js';
import { getCompanyById } from '../companies/companies.services.js';
import { generateInvoiceHtml } from './invoiceHtmlTemplate.js';
import puppeteer from 'puppeteer';
import { clearCache } from '../../middlewares/cache.js';

export const addInvoiceController = async (req, res) => {
    try {
        const invoiceData = {
            ...req.body,
            company_id: req.currentCompanyId,
            created_by: req.user.id
        };
        const result = await invoiceService.addInvoice(invoiceData);
        
        // Invalidate usage cache so dashboard reflects the new invoice count
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("inventory", req.currentCompanyId);
        clearCache("ledger", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId); // New invoices might show on dashboard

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
        
        // Invalidate usage and dashboard caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("inventory", req.currentCompanyId);
        clearCache("ledger", req.currentCompanyId);

        res.json({ message: 'Invoice updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error updating invoice' });
    }
};

export const cancelInvoiceController = async (req, res) => {
    try {
        const { id } = req.params;
        await invoiceService.cancelInvoice(id, req.user.id);
        
        // Invalidate caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("ledger", req.currentCompanyId);

        res.json({ message: 'Invoice cancelled successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error cancelling invoice' });
    }
};

export const softDeleteInvoiceController = async (req, res) => {
    try {
        const { id } = req.params;
        await invoiceService.softDeleteInvoice(id, req.currentCompanyId, req.user.id);
        
        // Invalidate caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.json({ message: 'Invoice moved to recycle bin' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error deleting invoice' });
    }
};

export const updateInvoiceNumberController = async (req, res) => {
    try {
        const { id } = req.params;
        const { invoice_number } = req.body;
        await invoiceService.updateInvoiceNumber(id, invoice_number);
        
        // No need to clear dashboard for just invoice number, but dashboard might show it? 
        // Better be safe as dashboard might list recent invoices.
        clearCache("dashboard", req.currentCompanyId);

        res.json({ message: 'Invoice number updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error updating invoice number' });
    }
};

export const bulkAddInvoicesController = async (req, res) => {
    try {
        const { invoices } = req.body;
        if (!invoices || !Array.isArray(invoices)) {
            return res.status(400).json({ message: 'Invalid invoices data' });
        }
        const result = await invoiceService.bulkAddInvoices(invoices, req.currentCompanyId, req.user.id);
        
        // Invalidate caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);
        clearCache("ledger", req.currentCompanyId);

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error processing bulk import' });
    }
};

export const bulkCancelInvoicesController = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: 'Invalid IDs data' });
        }
        const result = await invoiceService.bulkCancelInvoices(ids, req.user.id);
        
        // Invalidate caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error processing bulk cancellation' });
    }
};

export const bulkSoftDeleteInvoicesController = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: 'Invalid IDs data' });
        }
        const result = await invoiceService.bulkSoftDeleteInvoices(ids, req.currentCompanyId, req.user.id);
        
        // Invalidate caches
        clearCache("/api/v1/subscription/usage", req.currentCompanyId);
        clearCache("dashboard", req.currentCompanyId);

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || 'Error processing bulk deletion' });
    }
};

// Reusable Puppeteer browser instance (lazy-initialized)
let _browser = null;
const getBrowser = async () => {
    if (!_browser || !_browser.connected) {
        _browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
        });
    }
    return _browser;
};

/**
 * GET /api/v1/invoices/:id/pdf
 * Generates a PDF for the given invoice and streams it back.
 * Reads templateId and visibility from the company's invoice_settings.
 */
export const generateInvoicePDFController = async (req, res) => {
    let page = null;
    try {
        const { id } = req.params;
        const companyId = req.currentCompanyId;

        // 1. Fetch invoice (with items)
        const invoice = await invoiceService.getInvoiceById(id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        // 2. Fetch company
        const company = await getCompanyById(companyId);
        if (!company) return res.status(404).json({ message: 'Company not found' });

        // 3. Resolve template settings
        const settings = company.invoice_settings || {};
        const templateId = settings.templateId || 'modern';
        const visibility = settings.visibility || {
            logo: true, businessDetails: true, taxSummary: true,
            upiQr: false, terms: true, notes: true, bankDetails: true, signature: true,
        };

        // 4. Render HTML
        const html = generateInvoiceHtml(invoice, company, templateId, visibility);

        console.time(`PDF_Generation_${id}`);

        // 5. Launch Puppeteer and generate PDF
        const browser = await getBrowser();
        page = await browser.newPage();

        await page.setContent(html, { waitUntil: 'load', timeout: 60000 });
        // After load, wait for fonts to be ready
        await page.evaluateHandle('document.fonts.ready');

        const pdfOptions = templateId === 'thermal'
            ? { width: '80mm', printBackground: true, margin: { top: '0', bottom: '0', left: '0', right: '0' } }
            : { format: 'A4', printBackground: true, margin: { top: '0', bottom: '0', left: '0', right: '0' } };

        const pdfBuffer = await page.pdf(pdfOptions);

        console.timeEnd(`PDF_Generation_${id}`);

        // 6. Stream PDF back
        const filename = `Invoice_${invoice.invoice_number || id}.pdf`;
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Content-Length': pdfBuffer.length,
        });
        res.end(pdfBuffer);
    } catch (err) {
        console.error('PDF generation error:', err);
        res.status(500).json({ message: err.message || 'Failed to generate PDF' });
    } finally {
        if (page) await page.close().catch(() => {});
    }
};
