import apiClient from '../../../api/apiClient';

export const paymentService = {
  getPayments: async (params) => {
    const response = await apiClient.get('/payments/get', { params });
    console.log(response.data.data);
    return response.data.data;
  },

  addPayment: async (paymentData) => {
    const response = await apiClient.post('/payments/create', paymentData);
    return response.data.data;
  }
};




