import apiClient from '../../../api/apiClient';

export const itemsService = {
    /**
     * Add a new category
     * @param {Object} categoryData
     * @returns {Promise<Object>}
     */
    addCategory: async (categoryData) => {
        try {
            const response = await apiClient.post('/items/category/add', categoryData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding category:', error);
            throw error;
        }
    },

    /**
     * Get all categories
     * @returns {Promise<Array>}
     */
    getCategories: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await apiClient.get(`/items/category/get?page=${page}&limit=${limit}&search=${search}`);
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
            const response = await apiClient.post('/items/brand/add', brandData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding brand:', error);
            throw error;
        }
    },

    /**
     * Get all brands
     * @returns {Promise<Array>}
     */
    getBrands: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await apiClient.get(`/items/brand/get?page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching brands:', error);
            throw error;
        }
    },

    addUnit: async (unitData) => {
        try {
            const response = await apiClient.post('/items/unit/add', unitData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding unit:', error);
            throw error;
        }
    },

    getUnits: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await apiClient.get(`/items/unit/get?page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching units:', error);
            throw error;
        }
    },

    addModel: async (modelData) => {
        try {
            const response = await apiClient.post('/items/model/add', modelData);
            return response.data.data;
        } catch (error) {
            console.error('Error adding model:', error);
            throw error;
        }
    },

    getModels: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await apiClient.get(`/items/model/get?page=${page}&limit=${limit}&search=${search}`);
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

    getItems: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await apiClient.get(`/items/get?page=${page}&limit=${limit}&search=${search}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching items:', error);
            throw error;
        }
    },

    deleteItem: async (id) => {
        try {
            const response = await apiClient.delete(`/items/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting item:', error);
            throw error;
        }
    }
};




