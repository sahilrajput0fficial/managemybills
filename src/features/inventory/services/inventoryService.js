import apiClient from "../../../api/apiClient";

const inventoryService = {
  getStockLedger: async (params = {}) => {
    const { page = 1, limit = 10, search = '', type = '', item_id = '', godown_id = '', from_date = '', to_date = '' } = params;
    const response = await apiClient.get('/inventory/stock-ledger', {
      params: { page, limit, search, type, item_id, godown_id, from_date, to_date }
    });
    return response.data;
  }
};

export default inventoryService;
