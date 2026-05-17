import apiClient from '../../../api/apiClient';

export const supplierService = {
    /**
     * Create a new supplier
     * @param {Object} supplierData - The supplier information
     * @returns {Promise<Object>} The created supplier data
     */
    createSupplier: async (supplierData) => {
        try {
            const response = await apiClient.post('/supplier/create', supplierData);
            return response.data;
        } catch (error) {
            console.error('Error creating supplier:', error);
            throw error;
        }
    },

    /**
     * Fetch all suppliers
     * @returns {Promise<Array>} List of suppliers
     */
    getSuppliers: async (page = 1, limit = 5) => {
        try {
            const response = await apiClient.get(`/supplier/get?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            throw error;
        }
    },

    /**
     * Update an existing supplier
     * @param {string} id - Supplier ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated supplier data
     */
    updateSupplier: async (id, updates) => {
        const response = await apiClient.patch(`/supplier/${id}`, updates);
        return response.data;
    },

    /**
     * Get a supplier by ID
     * @param {string} id - Supplier ID
     * @returns {Promise<Object>} The supplier data
     */
    getSupplierById: async (id) => {
        const response = await apiClient.get(`/supplier/${id}`);
        return response.data;
    },

    deleteSupplier: async (id) => {
        try {
            const response = await apiClient.delete(`/supplier/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting supplier:', error);
            throw error;
        }
    },
};




