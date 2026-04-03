import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { invoiceService } from '../../features/invoices/services/invoiceService';

export const fetchInvoices = createAsyncThunk(
    'invoices/fetchInvoices',
    async ({ page = 1, limit = 10, companyId, search = '', partyId = '' }, { rejectWithValue }) => {
        try {
            const response = await invoiceService.getInvoices(page, limit, search, partyId);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch invoices');
        }
    }
);

export const addInvoice = createAsyncThunk(
    'invoices/addInvoice',
    async (invoiceData, { rejectWithValue }) => {
        try {
            const response = await invoiceService.addInvoice(invoiceData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add invoice');
        }
    }
);

export const deleteInvoice = createAsyncThunk(
    'invoices/deleteInvoice',
    async (invoiceId, { rejectWithValue }) => {
        try {
            await invoiceService.deleteInvoice(invoiceId);
            return invoiceId;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete invoice');
        }
    }
);

export const cancelInvoice = createAsyncThunk(
    'invoices/cancelInvoice',
    async (invoiceId, { rejectWithValue }) => {
        try {
            const response = await invoiceService.cancelInvoice(invoiceId);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to cancel invoice');
        }
    }
);

const initialState = {
    invoices: [],
    totalInvoices: 0,
    currentPage: 1,
    loading: false,
    error: null,
};

const invoiceSlice = createSlice({
    name: 'invoices',
    initialState,
    reducers: {
        clearInvoiceError: (state) => {
            state.error = null;
        },
        setCurrentPage: (state, action) => {
            state.currentPage = action.payload;
        },
        updateInvoiceLocally: (state, action) => {
            const updated = action.payload;
            const idx = state.invoices.findIndex(inv => inv.id === updated.id);
            if (idx !== -1) state.invoices[idx] = { ...state.invoices[idx], ...updated };
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchInvoices.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchInvoices.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices = action.payload.items;
                state.totalInvoices = action.payload.totalCount;
                state.currentPage = action.payload.currentPage;
            })
            .addCase(fetchInvoices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addInvoice.pending, (state) => {
                state.loading = true;
            })
            .addCase(addInvoice.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices.unshift(action.payload);
                state.totalInvoices++;
            })
            .addCase(addInvoice.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteInvoice.fulfilled, (state, action) => {
                state.invoices = state.invoices.filter(inv => inv.id !== action.payload);
                state.totalInvoices = Math.max(0, state.totalInvoices - 1);
            })
            .addCase(cancelInvoice.fulfilled, (state, action) => {
                const updated = action.payload?.data || action.payload;
                const idx = state.invoices.findIndex(inv => inv.id === updated?.id);
                if (idx !== -1) state.invoices[idx] = { ...state.invoices[idx], status: 'cancelled' };
            });
    },
});

export const { clearInvoiceError, setCurrentPage, updateInvoiceLocally } = invoiceSlice.actions;
export default invoiceSlice.reducer;

