import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { invoiceService } from '../../features/invoices/services/invoiceService';

const CACHE_TTL = 60 * 1000; // 60 seconds

export const fetchInvoices = createAsyncThunk(
    'invoices/fetchInvoices',
    async ({ page = 1, limit = 10, search = '', partyId = '', force = false }, { getState, rejectWithValue }) => {
        // Skip fetch if we have fresh data and haven't changed page/search
        const { lastFetched, lastSearch, lastPage } = getState().invoices;
        if (!force && lastFetched && Date.now() - lastFetched < CACHE_TTL
            && lastSearch === search && lastPage === page) {
            return null; // tell reducer: skip update, data is still fresh
        }
        try {
            const response = await invoiceService.getInvoices(page, limit, search, partyId);
            return { ...response, currentPage: page, search };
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
            return { id: invoiceId, ...response };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to cancel invoice');
        }
    }
);

export const fetchInvoiceById = createAsyncThunk(
    'invoices/fetchInvoiceById',
    async (id, { rejectWithValue }) => {
        try {
            const response = await invoiceService.getInvoiceById(id);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch invoice');
        }
    }
);

export const updateInvoice = createAsyncThunk(
    'invoices/updateInvoice',
    async ({ id, invoiceData }, { rejectWithValue }) => {
        try {
            const response = await invoiceService.updateInvoice(id, invoiceData);
            return { id, ...invoiceData, ...response };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update invoice');
        }
    }
);


export const updateInvoiceNumber = createAsyncThunk(
    'invoices/updateInvoiceNumber',
    async ({ id, invoice_number }, { rejectWithValue }) => {
        try {
            const response = await invoiceService.updateInvoiceNumber(id, invoice_number);
            return { id, invoice_number, ...response };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update invoice number');
        }
    }
);

export const bulkAddInvoices = createAsyncThunk(
    'invoices/bulkAddInvoices',
    async (invoices, { rejectWithValue }) => {
        try {
            const response = await invoiceService.bulkAddInvoices(invoices);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to bulk import invoices');
        }
    }
);

export const bulkDeleteInvoices = createAsyncThunk(
    'invoices/bulkDeleteInvoices',
    async (ids, { rejectWithValue }) => {
        try {
            await invoiceService.bulkDeleteInvoices(ids);
            return ids;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to bulk delete invoices');
        }
    }
);

export const bulkCancelInvoices = createAsyncThunk(
    'invoices/bulkCancelInvoices',
    async (ids, { rejectWithValue }) => {
        try {
            await invoiceService.bulkCancelInvoices(ids);
            return ids;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to bulk cancel invoices');
        }
    }
);

const initialState = {
    invoices: [],
    totalInvoices: 0,
    currentPage: 1,
    loading: false,
    error: null,
    lastFetched: null,
    lastSearch: '',
    lastPage: 1,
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
        },
        invalidateInvoiceCache: (state) => {
            state.lastFetched = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchInvoices.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchInvoices.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload === null) return; // cache hit — don't overwrite
                state.invoices = action.payload.items;
                state.totalInvoices = action.payload.totalCount;
                state.currentPage = action.payload.currentPage;
                state.lastFetched = Date.now();
                state.lastSearch = action.payload.search;
                state.lastPage = action.payload.currentPage;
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
                state.lastFetched = null; // invalidate cache after mutation
            })
            .addCase(addInvoice.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteInvoice.fulfilled, (state, action) => {
                state.invoices = state.invoices.filter(inv => inv.id !== action.payload);
                state.totalInvoices = Math.max(0, state.totalInvoices - 1);
                state.lastFetched = null;
            })
            .addCase(cancelInvoice.fulfilled, (state, action) => {
                const updatedId = action.payload?.id;
                const idx = state.invoices.findIndex(inv => inv.id === updatedId);
                if (idx !== -1) state.invoices[idx] = { ...state.invoices[idx], status: 'cancelled' };
            })
            .addCase(updateInvoice.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const idx = state.invoices.findIndex(inv => inv.id === updated.id);
                if (idx !== -1) {
                    state.invoices[idx] = { ...state.invoices[idx], ...updated };
                }
                state.lastFetched = null;
            })
            .addCase(updateInvoiceNumber.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateInvoiceNumber.fulfilled, (state, action) => {
                state.loading = false;
                const { id, invoice_number } = action.payload;
                const idx = state.invoices.findIndex(inv => inv.id === id);
                if (idx !== -1) {
                    state.invoices[idx] = { ...state.invoices[idx], invoice_number };
                }
                state.lastFetched = null;
            })
            .addCase(updateInvoiceNumber.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(bulkAddInvoices.pending, (state) => {
                state.loading = true;
            })
            .addCase(bulkAddInvoices.fulfilled, (state, action) => {
                state.loading = false;
                state.lastFetched = null; // Invalidate cache
            })
            .addCase(bulkAddInvoices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(bulkDeleteInvoices.pending, (state) => {
                state.loading = true;
            })
            .addCase(bulkDeleteInvoices.fulfilled, (state, action) => {
                state.loading = false;
                const deletedIds = action.payload;
                state.invoices = state.invoices.filter(inv => !deletedIds.includes(inv.id));
                state.totalInvoices = Math.max(0, state.totalInvoices - deletedIds.length);
                state.lastFetched = null;
            })
            .addCase(bulkDeleteInvoices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(bulkCancelInvoices.pending, (state) => {
                state.loading = true;
            })
            .addCase(bulkCancelInvoices.fulfilled, (state, action) => {
                state.loading = false;
                const cancelledIds = action.payload;
                state.invoices = state.invoices.map(inv => 
                    cancelledIds.includes(inv.id) ? { ...inv, status: 'cancelled' } : inv
                );
                state.lastFetched = null;
            })
            .addCase(bulkCancelInvoices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearInvoiceError, setCurrentPage, updateInvoiceLocally, invalidateInvoiceCache } = invoiceSlice.actions;
export default invoiceSlice.reducer;
