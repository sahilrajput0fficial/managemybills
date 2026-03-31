import apiClient from './apiClient';

export const customerService = {
    /**
     * Create a new customer/workspace
     * @param {Object} customerData - The customer information
     * @returns {Promise<Object>} The created customer data
     */
    createCustomer: async (customerData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            customerData.company_id = company_id;
            const response = await apiClient.post('/customer/create', customerData);
            return response.data;
        } catch (error) {
            console.error('Error creating customer:', error);
            throw error;
        }
    },

    /**
     * Fetch all customers for the current user
     * @returns {Promise<Array>} List of customers
     */
    getCustomers: async (page = 1, limit = 5, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/customer/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            console.log(response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching customers:', error);
            throw error;
        }
    },

    /**
     * Update an existing customer
     * @param {string} id - Customer ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated customer data
     */
    updateCustomer: async (id, updates) => {
        const response = await apiClient.patch(`/customer/${id}`, updates);
        return response.data;
    },


    /**
     * Get a    customer by ID
     * @param {string} id - Customer ID
     * @returns {Promise<Object>} The customer data
     */
    getCustomerById: async (id) => {
        const response = await apiClient.get(`/customer/${id}`);
        return response.data;
    },
};
