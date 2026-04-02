import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { customerService } from '../../features/customers/services/customerService';

export const fetchCustomers = createAsyncThunk(
  'customer/fetchCustomers',
  async ({ page, limit, companyId, search = '' }, { rejectWithValue }) => {
    if (!companyId || companyId === 'default') {
      return { items: [], totalItems: 0, currentPage: page };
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
        currentPage: page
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

const initialState = {
  items: [],
  totalItems: 0,
  currentPage: 1,
  loading: false,
  error: null,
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
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.totalItems = action.payload.totalItems;
        state.currentPage = action.payload.currentPage;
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
        // Option 1: Add locally. Option 2: Let fetchCustomers handle it on next refresh.
        // We'll just push it if we are on the first page or it fits.
        // For simplicity, usually we might just re-fetch or push.
        // state.items.unshift(action.payload);
      });
  },
});

export const { setCurrentPage, clearCustomerError, resetCustomerState } = customerSlice.actions;
export default customerSlice.reducer;

