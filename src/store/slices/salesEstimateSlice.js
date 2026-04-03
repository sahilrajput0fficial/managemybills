import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesEstimateService from '../../features/sales_estimates/services/salesEstimateService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchSalesEstimates = createAsyncThunk(
  'salesEstimates/fetchSalesEstimates',
  async ({ page = 1, limit = 10, search = '', force = false }, { getState, rejectWithValue }) => {
    const { lastFetched, lastSearch, lastPage } = getState().salesEstimates;
    if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL
        && lastSearch === search && lastPage === page) {
      return null; // cache hit
    }
    try {
      const response = await salesEstimateService.getAll({ page, limit, search });
      return { ...response, currentPage: page, search };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch sales estimates');
    }
  }
);

export const addSalesEstimate = createAsyncThunk(
  'salesEstimates/addSalesEstimate',
  async (estimateData, { rejectWithValue }) => {
    try {
      const response = await salesEstimateService.create(estimateData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add sales estimate');
    }
  }
);

const initialState = {
  estimates: [],
  totalEstimates: 0,
  currentPage: 1,
  loading: false,
  error: null,
  lastFetched: null,
  lastSearch: '',
  lastPage: 1,
};

const salesEstimateSlice = createSlice({
  name: 'salesEstimates',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    invalidateSalesEstimateCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesEstimates.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSalesEstimates.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload === null) return; // cache hit
        state.estimates = action.payload.items;
        state.totalEstimates = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
        state.lastFetched = Date.now();
        state.lastSearch = action.payload.search;
        state.lastPage = action.payload.currentPage;
      })
      .addCase(fetchSalesEstimates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addSalesEstimate.pending, (state) => {
        state.loading = true;
      })
      .addCase(addSalesEstimate.fulfilled, (state, action) => {
        state.loading = false;
        state.estimates.unshift(action.payload);
        state.totalEstimates++;
        state.lastFetched = null; // invalidate
      })
      .addCase(addSalesEstimate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, invalidateSalesEstimateCache } = salesEstimateSlice.actions;
export default salesEstimateSlice.reducer;
