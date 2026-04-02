import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { paymentService } from '../../features/payments/services/paymentService';

export const fetchPayments = createAsyncThunk(
  'payments/fetchPayments',
  async ({ companyId, page = 1, limit = 10, search = '', type = '' }, { rejectWithValue }) => {
    try {
      if (!companyId) return rejectWithValue('Company ID is required');
      const data = await paymentService.getPayments({ companyId, page, limit, search, type });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payments');
    }
  }
);

export const addPayment = createAsyncThunk(
  'payments/addPayment',
  async (paymentData, { rejectWithValue }) => {
    try {
      const data = await paymentService.addPayment(paymentData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to record payment');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState: {
    items: [],
    totalCount: 0,
    loading: false,
    error: null,
    currentPayment: null,
  },
  reducers: {
    clearPaymentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addPayment.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.totalCount += 1;
      });
  },
});

export const { clearPaymentError } = paymentSlice.actions;
export default paymentSlice.reducer;

