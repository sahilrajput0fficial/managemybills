import apiClient from '../../../api/apiClient';

const salesReturnService = {
  getAll: async (params) => {
    const response = await apiClient.get('/sales-returns/get', { params });
    return response.data;
  },
  
  create: async (returnData) => {
    const response = await apiClient.post('/sales-returns', returnData);
    return response.data;
  }
};

export default salesReturnService;




