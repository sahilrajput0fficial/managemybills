import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesReturnService from '../../features/sales_returns/services/salesReturnService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchSalesReturns = createAsyncThunk(
  'salesReturns/fetchSalesReturns',
  async ({ page = 1, limit = 10, search = '', force = false }, { getState, rejectWithValue }) => {
    const { lastFetched, lastSearch, lastPage } = getState().salesReturns;
    if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL
        && lastSearch === search && lastPage === page) {
      return null; // cache hit
    }
    try {
      const response = await salesReturnService.getAll({ page, limit, search });
      return { ...response, currentPage: page, search };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch sales returns');
    }
  }
);

export const addSalesReturn = createAsyncThunk(
  'salesReturns/addSalesReturn',
  async (returnData, { rejectWithValue }) => {
    try {
      const response = await salesReturnService.create(returnData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add sales return');
    }
  }
);

const initialState = {
  returns: [],
  totalReturns: 0,
  currentPage: 1,
  loading: false,
  error: null,
  lastFetched: null,
  lastSearch: '',
  lastPage: 1,
};

const salesReturnSlice = createSlice({
  name: 'salesReturns',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    invalidateSalesReturnCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesReturns.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSalesReturns.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload === null) return; // cache hit
        state.returns = action.payload.items;
        state.totalReturns = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.lastFetched = Date.now();
        state.lastSearch = action.payload.search;
        state.lastPage = action.payload.currentPage;
      })
      .addCase(fetchSalesReturns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addSalesReturn.pending, (state) => {
        state.loading = true;
      })
      .addCase(addSalesReturn.fulfilled, (state, action) => {
        state.loading = false;
        state.returns.unshift(action.payload);
        state.totalReturns++;
        state.lastFetched = null; // invalidate
      })
      .addCase(addSalesReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, invalidateSalesReturnCache } = salesReturnSlice.actions;
export default salesReturnSlice.reducer;
