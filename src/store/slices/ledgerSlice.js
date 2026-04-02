import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ledgerService } from '../../features/parties/services/ledgerService.js';

export const fetchLedger = createAsyncThunk(
  'ledger/fetchLedger',
  async (params, { rejectWithValue }) => {
    try {
      const response = await ledgerService.getLedger(params);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch ledger');
    }
  }
);

const initialState = {
  entries: [],
  loading: false,
  error: null,
};

const ledgerSlice = createSlice({
  name: 'ledger',
  initialState,
  reducers: {
    clearLedgerError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLedger.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLedger.fulfilled, (state, action) => {
        state.loading = false;
        state.entries = action.payload;
      })
      .addCase(fetchLedger.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLedgerError } = ledgerSlice.actions;
export default ledgerSlice.reducer;

