import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supplierService } from '../../features/suppliers/services/supplierService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchSuppliers = createAsyncThunk(
  'supplier/fetchSuppliers',
  async ({ page, limit, companyId, force = false }, { getState, rejectWithValue }) => {
    if (!companyId || companyId === 'default') {
      return { items: [], totalItems: 0, currentPage: page };
    }
    const { lastFetched, lastPage } = getState().supplier;
    if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL && lastPage === page) {
      return null; // cache hit
    }
    try {
      const result = await supplierService.getSuppliers(page, limit, companyId);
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
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch suppliers');
    }
  }
);

export const createSupplier = createAsyncThunk(
  'supplier/createSupplier',
  async (supplierData, { rejectWithValue }) => {
    try {
      const response = await supplierService.createSupplier(supplierData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to create supplier');
    }
  }
);

export const updateSupplier = createAsyncThunk(
  'supplier/updateSupplier',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const response = await supplierService.updateSupplier(id, updates);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update supplier');
    }
  }
);

export const deleteSupplier = createAsyncThunk(
  'supplier/deleteSupplier',
  async (id, { rejectWithValue }) => {
    try {
      await supplierService.deleteSupplier(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete supplier');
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
  lastPage: 1,
};

const supplierSlice = createSlice({
  name: 'supplier',
  initialState,
  reducers: {
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    clearSupplierError: (state) => {
      state.error = null;
    },
    resetSupplierState: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.currentPage = 1;
      state.lastFetched = null;
    },
    invalidateSupplierCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload === null) return; // cache hit
        state.items = action.payload.items;
        state.totalItems = action.payload.totalItems;
        state.currentPage = action.payload.currentPage;
        state.lastFetched = Date.now();
        state.lastPage = action.payload.currentPage;
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createSupplier.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.totalItems++;
        state.loading = false;
        state.error = null;
        state.lastFetched = null;
      })
      .addCase(deleteSupplier.fulfilled, (state, action) => {
        state.items = state.items.filter(s => s.id !== action.payload);
        state.totalItems--;
        state.lastFetched = null;
      });
  },
});

export const { setCurrentPage, clearSupplierError, resetSupplierState, invalidateSupplierCache } = supplierSlice.actions;
export default supplierSlice.reducer;
