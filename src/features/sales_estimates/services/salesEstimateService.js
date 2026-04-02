import apiClient from '../../../api/apiClient';

const salesEstimateService = {
  getAll: async (params) => {
    const response = await apiClient.get('/sales-estimates/get', { params });
    return response.data;
  },
  
  create: async (estimateData) => {
    const response = await apiClient.post('/sales-estimates', estimateData);
    return response.data;
  }
};

export default salesEstimateService;




