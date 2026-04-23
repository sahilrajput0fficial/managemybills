import apiClient from '../../../api/apiClient';

export const invoiceService = {
    getInvoices: async (page = 1, limit = 10, search = '', partyId = '') => {
        try {
            const response = await apiClient.get('/invoices/get', {
                params: { page, limit, search, partyId }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching invoices:', error);
            throw error;
        }
    },
    addInvoice: async (invoiceData) => {
        const response = await apiClient.post('/invoices', invoiceData);
        return response.data;
    },
    getInvoiceById: async (id) => {
        const response = await apiClient.get(`/invoices/${id}`);
        return response.data;
    },
    updateInvoice: async (id, invoiceData) => {
        const response = await apiClient.put(`/invoices/${id}`, invoiceData);
        return response.data;
    },
    updateInvoiceNumber: async (id, invoice_number) => {
        const response = await apiClient.patch(`/invoices/${id}/invoice_number`, { invoice_number });
        return response.data;
    },
    cancelInvoice: async (id) => {
        const response = await apiClient.patch(`/invoices/${id}/cancel`);
        return response.data;
    },
    deleteInvoice: async (id) => {
        const response = await apiClient.delete(`/invoices/${id}`);
        return response.data;
    },
    bulkAddInvoices: async (invoices) => {
        const response = await apiClient.post('/invoices/bulk', { invoices });
        return response.data;
    },
    bulkCancelInvoices: async (ids) => {
        const response = await apiClient.post('/invoices/bulk-cancel', { ids });
        return response.data;
    },
    bulkDeleteInvoices: async (ids) => {
        const response = await apiClient.post('/invoices/bulk-delete', { ids });
        return response.data;
    },

    /**
     * Download invoice PDF (triggers browser save-as dialog).
     * The backend fetches the invoice + company and renders via Puppeteer.
     */
    downloadInvoicePDF: async (invoiceId, invoiceNumber) => {
        const response = await apiClient.get(`/invoices/${invoiceId}/pdf`, {
            responseType: 'blob',
        });
        const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `Invoice_${invoiceNumber || invoiceId}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    },

    /**
     * Fetch invoice PDF as a Blob (used for Supabase upload / WhatsApp share).
     */
    getInvoicePDFBlob: async (invoiceId) => {
        const response = await apiClient.get(`/invoices/${invoiceId}/pdf`, {
            responseType: 'blob',
        });
        return new Blob([response.data], { type: 'application/pdf' });
    },
};




