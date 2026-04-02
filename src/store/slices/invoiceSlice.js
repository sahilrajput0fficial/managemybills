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
            });
    },
});

export const { clearInvoiceError, setCurrentPage } = invoiceSlice.actions;
export default invoiceSlice.reducer;

