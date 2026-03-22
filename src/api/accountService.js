import apiClient from './apiClient';

export const accountService = {
    /**
     * Create a new account
     * @param {Object} data - Account data
     * @returns {Promise<Object>} The created account
     */
    createAccount: async (data) => {
        try {
            const response = await apiClient.post('/accounts/create', data);
            return response.data;
        } catch (error) {
            console.error('Error creating account:', error);
            throw error;
        }
    },

    /**
     * Get all accounts for a company
     * @param {string} companyId - Company ID
     * @returns {Promise<Array>} List of accounts
     */
    getAccounts: async (companyId) => {
        try {
            const response = await apiClient.get(`/accounts/get?companyId=${companyId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching accounts:', error);
            throw error;
        }
    },

    /**
     * Get an account by ID
     * @param {string} id - Account ID
     * @returns {Promise<Object>} The account data
     */
    getAccountById: async (id) => {
        try {
            const response = await apiClient.get(`/accounts/get/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching account:', error);
            throw error;
        }
    },

    /**
     * Update an existing account
     * @param {string} id - Account ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated account data
     */
    updateAccount: async (id, updates) => {
        try {
            const response = await apiClient.patch(`/accounts/${id}`, updates);
            return response.data;
        } catch (error) {
            console.error('Error updating account:', error);
            throw error;
        }
    },

    /**
     * Delete an account
     * @param {string} id - Account ID
     * @returns {Promise<Object>}
     */
    deleteAccount: async (id) => {
        try {
            const response = await apiClient.delete(`/accounts/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting account:', error);
            throw error;
        }
    }
};
