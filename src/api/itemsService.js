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
            return response.data.data;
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
            const response = await apiClient.get(`/items/category/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    },

    /**
     * Add a new brand
     * @param {Object} brandData
     * @returns {Promise<Object>}
     */
    addBrand: async (brandData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            brandData.company_id = company_id;
            const response = await apiClient.post('/items/brand/add', brandData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding brand:', error);
            throw error;
        }
    },

    /**
     * Get all brands for a company
     * @param {string} companyIdOverride
     * @returns {Promise<Array>}
     */
    getBrands: async (page = 1, limit = 10, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/items/brand/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching brands:', error);
            throw error;
        }
    },

    addUnit: async (unitData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            unitData.company_id = company_id;
            const response = await apiClient.post('/items/unit/add', unitData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding unit:', error);
            throw error;
        }
    },

    getUnits: async (page = 1, limit = 10, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/items/unit/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching units:', error);
            throw error;
        }
    },

    addModel: async (modelData) => {
        try {
            const company_id = localStorage.getItem("activeCompanyId");
            modelData.company_id = company_id;
            const response = await apiClient.post('/items/model/add', modelData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding model:', error);
            throw error;
        }
    },

    getModels: async (page = 1, limit = 10, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/items/model/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching models:', error);
            throw error;
        }
    },

    addItem: async (itemData) => {
        try {
            const response = await apiClient.post('/items/add', itemData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding item:', error);
            throw error;
        }
    },

    getItems: async (page = 1, limit = 10, companyIdOverride = null, search = '') => {
        try {
            const company_id = companyIdOverride || localStorage.getItem("activeCompanyId");
            const response = await apiClient.get(`/items/get?companyId=${company_id}&page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching items:', error);
            throw error;
        }
    }
};
