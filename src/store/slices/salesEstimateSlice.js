import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesEstimateService from '../../features/sales_estimates/services/salesEstimateService';

export const fetchSalesEstimates = createAsyncThunk(
  'salesEstimates/fetchSalesEstimates',
  async ({ page = 1, limit = 10, search = '' }, { rejectWithValue }) => {
    try {
      const response = await salesEstimateService.getAll({ page, limit, search });
      return { ...response, currentPage: page };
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
};

const salesEstimateSlice = createSlice({
  name: 'salesEstimates',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesEstimates.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSalesEstimates.fulfilled, (state, action) => {
        state.loading = false;
        state.estimates = action.payload.items;
        state.totalEstimates = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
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
      })
      .addCase(addSalesEstimate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = salesEstimateSlice.actions;
export default salesEstimateSlice.reducer;

