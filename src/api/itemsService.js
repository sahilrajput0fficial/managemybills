import apiClient from './apiClient';

export const itemsService = {
    /**
     * Add a new category
     * @param {Object} categoryData
     * @returns {Promise<Object>}
     */
    addCategory: async (categoryData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            categoryData.company_id = company_id;
            const response = await apiClient.post('/items/category/add', categoryData);
            return response.data;
        } catch (error) {
            console.error('Error adding category:', error);
            throw error;
        }
    },

    /**
     * Get all categories for a company
     * @param {string} companyIdOverride
     * @returns {Promise<Array>}
     */
    getCategories: async (page = 1, limit = 10, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/items/category/get/${company_id}?page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    }
};
