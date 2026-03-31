import apiClient from './apiClient';

export const supplierService = {
    /**
     * Create a new customer/workspace
     * @param {Object} customerData - The customer information
     * @returns {Promise<Object>} The created customer data
     */
    createSupplier: async (supplierData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            supplierData.company_id = company_id;
            const response = await apiClient.post('/supplier/create', supplierData);
            return response.data;
        } catch (error) {
            console.error('Error creating supplier:', error);
            throw error;
        }
    },

    /**
     * Fetch all customers for the current user
     * @returns {Promise<Array>} List of customers
     */
    getSuppliers: async (page = 1, limit = 5, companyIdOverride = null) => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/supplier/get?companyId=${company_id}&page=${page}&limit=${limit}`);
            console.log(response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            throw error;
        }
    },

    /**
     * Update an existing customer
     * @param {string} id - Customer ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated customer data
     */
    updateSupplier: async (id, updates) => {
        const response = await apiClient.patch(`/supplier/${id}`, updates);
        return response.data;
    },


    /**
     * Get a    customer by ID
     * @param {string} id - Customer ID
     * @returns {Promise<Object>} The customer data
     */
    getSupplierById: async (id) => {
        const response = await apiClient.get(`/supplier/${id}`);
        return response.data;
    },
};
