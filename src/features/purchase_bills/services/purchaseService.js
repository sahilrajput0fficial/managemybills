import apiClient from '../../../api/apiClient';

export const purchaseService = {
    // Purchase Bills
    createPurchaseBill: async (billData) => {
        const response = await apiClient.post('/purchase-bills', billData);
        return response.data;
    },
    getPurchaseBills: async (page = 1, limit = 10, search = '', supplierId = '') => {
        const response = await apiClient.get(`/purchase-bills?page=${page}&limit=${limit}&search=${search}&supplierId=${supplierId}`);
        return response.data;
    },
    getPurchaseBillById: async (id) => {
        const response = await apiClient.get(`/purchase-bills/${id}`);
        return response.data;
    },

    // Purchase Orders
    createPurchaseOrder: async (orderData) => {
        const response = await apiClient.post('/purchase-orders', orderData);
        return response.data;
    },
    getPurchaseOrders: async (page = 1, limit = 10, search = '') => {
        const response = await apiClient.get(`/purchase-orders?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    },

    // Purchase Returns
    createPurchaseReturn: async (returnData) => {
        const response = await apiClient.post('/purchase-returns', returnData);
        return response.data;
    },
    getPurchaseReturns: async (page = 1, limit = 10, search = '') => {
        const response = await apiClient.get(`/purchase-returns?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    }
};




