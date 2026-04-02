import apiClient from './apiClient';

export const purchaseService = {
    // Purchase Bills
    createPurchaseBill: async (billData) => {
        const response = await apiClient.post('/purchases/bills', billData);
        return response.data;
    },
    getPurchaseBills: async (page = 1, limit = 10, search = '', supplierId = '') => {
        const response = await apiClient.get(`/purchases/bills?page=${page}&limit=${limit}&search=${search}&supplierId=${supplierId}`);
        return response.data;
    },
    getPurchaseBillById: async (id) => {
        const response = await apiClient.get(`/purchases/bills/${id}`);
        return response.data;
    },

    // Purchase Orders
    createPurchaseOrder: async (orderData) => {
        const response = await apiClient.post('/purchases/orders', orderData);
        return response.data;
    },
    getPurchaseOrders: async (page = 1, limit = 10, search = '') => {
        const response = await apiClient.get(`/purchases/orders?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    },

    // Purchase Returns
    createPurchaseReturn: async (returnData) => {
        const response = await apiClient.post('/purchases/returns', returnData);
        return response.data;
    },
    getPurchaseReturns: async (page = 1, limit = 10, search = '') => {
        const response = await apiClient.get(`/purchases/returns?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    }
};
