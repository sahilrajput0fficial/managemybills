import apiClient from '../../../api/apiClient';

export const incomeExpensesService = {
  // Categories
  getCategories: async (type) => {
    try {
      const response = await apiClient.get('/categories', {
        params: { type }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },
  createCategory: async (categoryData) => {
    try {
      const response = await apiClient.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },
  updateCategory: async (id, categoryData) => {
    try {
      const response = await apiClient.put(`/categories/${id}`, categoryData);
      return response.data;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },
  deleteCategory: async (id) => {
    try {
      const response = await apiClient.delete(`/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },

  // Income/Expenses Entries
  getEntries: async (type) => {
    try {
      const response = await apiClient.get('/income-expenses', {
        params: { type }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching entries:', error);
      throw error;
    }
  },
  createEntry: async (entryData) => {
    try {
      const response = await apiClient.post('/income-expenses', entryData);
      return response.data;
    } catch (error) {
      console.error('Error creating entry:', error);
      throw error;
    }
  },
  updateEntry: async (id, entryData) => {
    try {
      const response = await apiClient.put(`/income-expenses/${id}`, entryData);
      return response.data;
    } catch (error) {
      console.error('Error updating entry:', error);
      throw error;
    }
  },
  deleteEntry: async (id) => {
    try {
      const response = await apiClient.delete(`/income-expenses/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting entry:', error);
      throw error;
    }
  }
};
