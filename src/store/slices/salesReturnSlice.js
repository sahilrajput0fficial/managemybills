import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesReturnService from '../../features/sales_returns/services/salesReturnService';

export const fetchSalesReturns = createAsyncThunk(
  'salesReturns/fetchSalesReturns',
  async ({ page = 1, limit = 10, search = '' }, { rejectWithValue }) => {
    try {
      const response = await salesReturnService.getAll({ page, limit, search });
      return { ...response, currentPage: page };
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
};

const salesReturnSlice = createSlice({
  name: 'salesReturns',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesReturns.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSalesReturns.fulfilled, (state, action) => {
        state.loading = false;
        state.returns = action.payload.items;
        state.totalReturns = action.payload.totalCount;
        state.currentPage = action.payload.currentPage;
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
      })
      .addCase(addSalesReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = salesReturnSlice.actions;
export default salesReturnSlice.reducer;

