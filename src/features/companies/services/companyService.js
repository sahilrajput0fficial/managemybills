import apiClient from '../../../api/apiClient';

export const companyService = {
    /**
     * Create a new company/workspace
     * @param {Object} companyData - The company information
     * @returns {Promise<Object>} The created company data
     */
    createCompany: async (companyData) => {
        try {
            const response = await apiClient.post('/companies/create', companyData);
            return response.data;
        } catch (error) {
            console.error('Error creating company:', error);
            throw error;
        }
    },

    /**
     * Fetch all companies for the current user
     * @returns {Promise<Array>} List of companies
     */
    getCompanies: async () => {
        const response = await apiClient.get('/companies/get');
        return response.data;
    },

    /**
     * Update an existing company
     * @param {string} id - Company ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated company data
     */
    updateCompany: async (id, updates) => {
        const response = await apiClient.patch(`/companies/${id}`, updates);
        return response.data;
    },


    /**
     * Get a company by ID
     * @param {string} id - Company ID
     * @returns {Promise<Object>} The company data
     */
    getCompanyById: async (id) => {
        try {
            const response = await apiClient.get(`/companies/get/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching company:', error);
            throw error;
        }
    },
};




