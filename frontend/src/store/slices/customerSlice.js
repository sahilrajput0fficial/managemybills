import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { customerService } from '../../features/customers/services/customerService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchCustomers = createAsyncThunk(
  'customer/fetchCustomers',
  async ({ page, limit, companyId, search = '', force = false }, { getState, rejectWithValue }) => {
    if (!companyId || companyId === 'default') {
      return { items: [], totalItems: 0, currentPage: page };
    }
    const { lastFetched, lastSearch, lastPage } = getState().customer;
    if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL
        && lastSearch === search && lastPage === page) {
      return null; // cache hit
    }
    try {
      const result = await customerService.getCustomers(page, limit, search);
      const mappedData = Array.isArray(result) ? result : (result.data || []);

      const uiReadyData = mappedData.map(dbCust => ({
        ...dbCust,
        contact: dbCust.mobile || 'N/A',
        gstType: dbCust.reg_type || 'Unregistered',
        creditLimit: Number(dbCust.credit_limit) || 0,
        balance: Number(dbCust.opening_balance) || 0,
        dueDate: dbCust.opening_balance_date ? new Date(dbCust.opening_balance_date).toLocaleDateString() : 'N/A',
        status: dbCust.status || 'Active'
      }));

      return {
        items: uiReadyData,
        totalItems: result.totalCount || 0,
        currentPage: page,
        search,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch customers');
    }
  }
);

export const createCustomer = createAsyncThunk(
  'customer/createCustomer',
  async (customerData, { rejectWithValue }) => {
    try {
      const response = await customerService.createCustomer(customerData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to create customer');
    }
  }
);

export const updateCustomer = createAsyncThunk(
  'customer/updateCustomer',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const response = await customerService.updateCustomer(id, updates);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update customer');
    }
  }
);

export const deleteCustomer = createAsyncThunk(
  'customer/deleteCustomer',
  async (id, { rejectWithValue }) => {
    try {
      await customerService.deleteCustomer(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete customer');
    }
  }
);

const initialState = {
  items: [],
  totalItems: 0,
  currentPage: 1,
  loading: false,
  error: null,
  lastFetched: null,
  lastSearch: '',
  lastPage: 1,
};

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    clearCustomerError: (state) => {
      state.error = null;
    },
    resetCustomerState: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.currentPage = 1;
      state.lastFetched = null;
    },
    invalidateCustomerCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload === null) return; // cache hit
        state.items = action.payload.items;
        state.totalItems = action.payload.totalItems;
        state.currentPage = action.payload.currentPage;
        state.lastFetched = Date.now();
        state.lastSearch = action.payload.search;
        state.lastPage = action.payload.currentPage;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.totalItems++;
        state.loading = false;
        state.error = null;
        state.lastFetched = null; // invalidate after mutation
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const idx = state.items.findIndex(c => c.id === action.payload?.id);
        if (idx !== -1) state.items[idx] = { ...state.items[idx], ...action.payload };
        state.lastFetched = null;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.items = state.items.filter(c => c.id !== action.payload);
        state.totalItems--;
        state.lastFetched = null;
      });
  },
});

export const { setCurrentPage, clearCustomerError, resetCustomerState, invalidateCustomerCache } = customerSlice.actions;
export default customerSlice.reducer;
