import apiClient from './apiClient';

export const ledgerService = {
  getLedger: async (params) => {
    const response = await apiClient.get('/ledger', { params });
    return response.data;
  }
};
