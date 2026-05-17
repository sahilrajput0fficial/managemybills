import apiClient from '../../../api/apiClient';

export const customerService = {
    /**
     * Create a new customer
     * @param {Object} customerData - The customer information
     * @returns {Promise<Object>} The created customer data
     */
    createCustomer: async (customerData) => {
        try {
            const response = await apiClient.post('/customer/create', customerData);
            return response.data;
        } catch (error) {
            console.error('Error creating customer:', error);
            throw error;
        }
    },

    /**
     * Fetch all customers
     * @returns {Promise<Array>} List of customers
     */
    getCustomers: async (page = 1, limit = 5, search = '') => {
        try {
            const response = await apiClient.get(`/customer/get?page=${page}&limit=${limit}&search=${search}`);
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
        try {
            const response = await apiClient.put(`/customer/update/${id}`, updates);
            return response.data;
        } catch (error) {
            console.error('Error updating customer:', error);
            throw error;
        }
    },

    /**
     * Get a customer by ID
     * @param {string} id - Customer ID
     * @returns {Promise<Object>} The customer data
     */
    getCustomerById: async (id) => {
        const response = await apiClient.get(`/customer/get/${id}`);
        return response.data;
    },

    deleteCustomer: async (id) => {
        try {
            const response = await apiClient.delete(`/customer/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting customer:', error);
            throw error;
        }
    },
};




