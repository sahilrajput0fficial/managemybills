import apiClient from '../../../api/apiClient';

export const recycleBinService = {
    /**
     * Get all items from the recycle bin
     * @param {number} page
     * @param {number} limit
     * @param {string} type
     * @returns {Promise<Object>}
     */
    getRecycleBinItems: async (page = 1, limit = 10, type = '') => {
        try {
            const response = await apiClient.get(`/recycle-bin?page=${page}&limit=${limit}&type=${type}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching recycle bin items:', error);
            throw error;
        }
    },

    /**
     * Restore an item from the recycle bin
     * @param {string} id
     * @returns {Promise<Object>}
     */
    restoreItem: async (id) => {
        try {
            const response = await apiClient.post(`/recycle-bin/restore/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error restoring item:', error);
            throw error;
        }
    },

    /**
     * Permanently delete an item from the recycle bin
     * @param {string} id
     * @returns {Promise<Object>}
     */
    permanentDelete: async (id) => {
        try {
            const response = await apiClient.delete(`/recycle-bin/purge/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error purging item:', error);
            throw error;
        }
    },

    bulkRestore: async (ids) => {
        try {
            const response = await apiClient.post('/recycle-bin/bulk-restore', { ids });
            return response.data;
        } catch (error) {
            console.error('Error bulk restoring items:', error);
            throw error;
        }
    },

    bulkPurge: async (ids) => {
        try {
            const response = await apiClient.delete('/recycle-bin/bulk-purge', { data: { ids } });
            return response.data;
        } catch (error) {
            console.error('Error bulk purging items:', error);
            throw error;
        }
    }
};

