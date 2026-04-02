import apiClient from '../../../api/apiClient';

const salesOrderService = {
  getAll: async (params) => {
    const response = await apiClient.get('/sales-orders/get', { params });
    return response.data;
  },
  
  create: async (orderData) => {
    const response = await apiClient.post('/sales-orders', orderData);
    return response.data;
  }
};

export default salesOrderService;




