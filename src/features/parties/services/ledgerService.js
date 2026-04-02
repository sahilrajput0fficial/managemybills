import apiClient from '../../../api/apiClient';

export const ledgerService = {
  getLedger: async (params) => {
    const response = await apiClient.get('/ledger', { params });
    return response.data;
  },
  getLedgerAccountEntries: async (params) => {
    const response = await apiClient.get('/ledger-accounts', { params });
    return response.data;
  },
  getLedgerAccountById: async (accountId, params) => {
    const response = await apiClient.get(`/ledger-accounts/${accountId}`, { params });
    return response.data;
  }
};




