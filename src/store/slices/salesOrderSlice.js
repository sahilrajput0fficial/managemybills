import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesOrderService from '../../features/sales_orders/services/salesOrderService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchSalesOrders = createAsyncThunk(
  'salesOrders/fetchSalesOrders',
  async ({ page = 1, limit = 10, search = '', force = false }, { getState, rejectWithValue }) => {
    const { lastFetched, lastSearch, lastPage } = getState().salesOrders;
    if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL
        && lastSearch === search && lastPage === page) {
      return null; // cache hit
    }
    try {
      const response = await salesOrderService.getAll({ page, limit, search });
      return { ...response, currentPage: page, search };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch sales orders');
    }
  }
);

export const addSalesOrder = createAsyncThunk(
  'salesOrders/addSalesOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await salesOrderService.create(orderData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add sales order');
    }
  }
);

const initialState = {
  orders: [],
  totalOrders: 0,
  currentPage: 1,
  loading: false,
  error: null,
  lastFetched: null,
  lastSearch: '',
  lastPage: 1,
};

const salesOrderSlice = createSlice({
  name: 'salesOrders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    invalidateSalesOrderCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSalesOrders.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload === null) return; // cache hit
        state.orders = action.payload.items;
        state.totalOrders = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.lastFetched = Date.now();
        state.lastSearch = action.payload.search;
        state.lastPage = action.payload.currentPage;
      })
      .addCase(fetchSalesOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addSalesOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(addSalesOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
        state.totalOrders++;
        state.lastFetched = null; // invalidate
      })
      .addCase(addSalesOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, invalidateSalesOrderCache } = salesOrderSlice.actions;
export default salesOrderSlice.reducer;
