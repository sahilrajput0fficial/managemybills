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
    }
};




