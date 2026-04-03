import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { purchaseService } from '../../features/purchase_bills/services/purchaseService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchPurchaseBills = createAsyncThunk(
  'purchase/fetchBills',
  async ({ page, limit, search, companyId, supplierId, force = false }, { getState, rejectWithValue }) => {
    const { bills } = getState().purchase;
    if (!force && bills.lastFetched && Date.now() - bills.lastFetched < CACHE_TTL
        && bills.lastSearch === (search || '') && bills.lastPage === page) {
      return { type: 'bills', data: null }; // cache hit
    }
    try {
      const response = await purchaseService.getPurchaseBills(page, limit, search, supplierId);
      return { type: 'bills', data: { ...response, search: search || '', currentPage: page } };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createPurchaseBill = createAsyncThunk(
  'purchase/createBill',
  async (billData, { rejectWithValue }) => {
    try {
      const response = await purchaseService.createPurchaseBill(billData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPurchaseBillById = createAsyncThunk(
  'purchase/fetchBillById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await purchaseService.getPurchaseBillById(id);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPurchaseOrders = createAsyncThunk(
  'purchase/fetchOrders',
  async ({ page, limit, search, force = false }, { getState, rejectWithValue }) => {
    const { orders } = getState().purchase;
    if (!force && orders.lastFetched && Date.now() - orders.lastFetched < CACHE_TTL
        && orders.lastSearch === (search || '') && orders.lastPage === page) {
      return { type: 'orders', data: null };
    }
    try {
      const response = await purchaseService.getPurchaseOrders(page, limit, search);
      return { type: 'orders', data: { ...response, search: search || '', currentPage: page } };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createPurchaseOrder = createAsyncThunk(
  'purchase/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await purchaseService.createPurchaseOrder(orderData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPurchaseReturns = createAsyncThunk(
  'purchase/fetchReturns',
  async ({ page, limit, search, force = false }, { getState, rejectWithValue }) => {
    const { returns } = getState().purchase;
    if (!force && returns.lastFetched && Date.now() - returns.lastFetched < CACHE_TTL
        && returns.lastSearch === (search || '') && returns.lastPage === page) {
      return { type: 'returns', data: null };
    }
    try {
      const response = await purchaseService.getPurchaseReturns(page, limit, search);
      return { type: 'returns', data: { ...response, search: search || '', currentPage: page } };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createPurchaseReturn = createAsyncThunk(
  'purchase/createReturn',
  async (returnData, { rejectWithValue }) => {
    try {
      const response = await purchaseService.createPurchaseReturn(returnData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const subState = { items: [], totalItems: 0, loading: false, error: null, lastFetched: null, lastSearch: '', lastPage: 1 };

const initialState = {
  bills:   { ...subState },
  orders:  { ...subState },
  returns: { ...subState },
};

const purchaseSlice = createSlice({
  name: 'purchase',
  initialState,
  reducers: {
    invalidatePurchaseCache: (state) => {
      state.bills.lastFetched = null;
      state.orders.lastFetched = null;
      state.returns.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Bills
      .addCase(fetchPurchaseBills.pending, (state) => { state.bills.loading = true; })
      .addCase(fetchPurchaseBills.fulfilled, (state, action) => {
        state.bills.loading = false;
        if (action.payload.data === null) return; // cache hit
        state.bills.items = action.payload.data.items;
        state.bills.totalItems = action.payload.data.totalCount;
        state.bills.lastFetched = Date.now();
        state.bills.lastSearch = action.payload.data.search;
        state.bills.lastPage = action.payload.data.currentPage;
      })
      .addCase(fetchPurchaseBills.rejected, (state, action) => {
        state.bills.loading = false;
        state.bills.error = action.payload;
      })
      .addCase(createPurchaseBill.fulfilled, (state) => {
        state.bills.lastFetched = null; // invalidate
      })
      // Orders
      .addCase(fetchPurchaseOrders.pending, (state) => { state.orders.loading = true; })
      .addCase(fetchPurchaseOrders.fulfilled, (state, action) => {
        state.orders.loading = false;
        if (action.payload.data === null) return;
        state.orders.items = action.payload.data.items;
        state.orders.totalItems = action.payload.data.totalCount;
        state.orders.lastFetched = Date.now();
        state.orders.lastSearch = action.payload.data.search;
        state.orders.lastPage = action.payload.data.currentPage;
      })
      .addCase(fetchPurchaseOrders.rejected, (state, action) => {
        state.orders.loading = false;
        state.orders.error = action.payload;
      })
      .addCase(createPurchaseOrder.fulfilled, (state) => {
        state.orders.lastFetched = null;
      })
      // Returns
      .addCase(fetchPurchaseReturns.pending, (state) => { state.returns.loading = true; })
      .addCase(fetchPurchaseReturns.fulfilled, (state, action) => {
        state.returns.loading = false;
        if (action.payload.data === null) return;
        state.returns.items = action.payload.data.items;
        state.returns.totalItems = action.payload.data.totalCount;
        state.returns.lastFetched = Date.now();
        state.returns.lastSearch = action.payload.data.search;
        state.returns.lastPage = action.payload.data.currentPage;
      })
      .addCase(fetchPurchaseReturns.rejected, (state, action) => {
        state.returns.loading = false;
        state.returns.error = action.payload;
      })
      .addCase(createPurchaseReturn.fulfilled, (state) => {
        state.returns.lastFetched = null;
      });
  },
});

export const { invalidatePurchaseCache } = purchaseSlice.actions;
export default purchaseSlice.reducer;
