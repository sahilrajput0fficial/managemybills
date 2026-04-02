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
        try {
            const response = await apiClient.post('/invoices', invoiceData);
            return response.data;
        } catch (error) {
            console.error('Error adding invoice:', error);
            throw error;
        }
    }
};




