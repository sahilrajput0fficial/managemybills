import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { recycleBinService } from '../../features/dashboard/services/recycleBinService';

export const fetchRecycleBinItems = createAsyncThunk(
    'recycleBin/fetchItems',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, type = '' } = typeof arg === 'object' ? arg : {};
            const response = await recycleBinService.getRecycleBinItems(page, limit, type);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch recycle bin');
        }
    }
);

export const restoreItem = createAsyncThunk(
    'recycleBin/restoreItem',
    async (id, { rejectWithValue }) => {
        try {
            const response = await recycleBinService.restoreItem(id);
            return { id, message: response.message };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to restore item');
        }
    }
);

export const permanentDelete = createAsyncThunk(
    'recycleBin/permanentDelete',
    async (id, { rejectWithValue }) => {
        try {
            const response = await recycleBinService.permanentDelete(id);
            return { id, message: response.message };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to purge item');
        }
    }
);

export const bulkRestoreItems = createAsyncThunk(
    'recycleBin/bulkRestoreItems',
    async (ids, { rejectWithValue }) => {
        try {
            const response = await recycleBinService.bulkRestore(ids);
            return { ids, results: response.results };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to bulk restore');
        }
    }
);

export const bulkPurgeItems = createAsyncThunk(
    'recycleBin/bulkPurgeItems',
    async (ids, { rejectWithValue }) => {
        try {
            const response = await recycleBinService.bulkPurge(ids);
            return { ids: response.purgedIds };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to bulk purge');
        }
    }
);

const initialState = {
    items: [],
    totalCount: 0,
    currentPage: 1,
    loading: false,
    error: null,
    stats: {
        invoice: 0,
        item: 0,
        customer: 0,
        supplier: 0,
        total: 0
    }
};

const recycleBinSlice = createSlice({
    name: 'recycleBin',
    initialState,
    reducers: {
        clearRecycleBinError: (state) => {
            state.error = null;
        },
        setRecycleBinPage: (state, action) => {
            state.currentPage = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRecycleBinItems.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRecycleBinItems.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.items;
                state.totalCount = action.payload.totalCount;
                state.currentPage = action.payload.currentPage;
                state.stats.invoice = Number(action.payload.stats?.invoice || 0);
                state.stats.item = Number(action.payload.stats?.item || 0);
                state.stats.customer = Number(action.payload.stats?.customer || 0);
                state.stats.supplier = Number(action.payload.stats?.supplier || 0);
                state.stats.total = state.stats.invoice + state.stats.item + state.stats.customer + state.stats.supplier;
            })
            .addCase(fetchRecycleBinItems.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(restoreItem.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item.id !== action.payload.id);
                state.totalCount--;
                // Note: Stats will be re-fetched by the component or we can update local state
            })
            .addCase(permanentDelete.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item.id !== action.payload.id);
                state.totalCount--;
            })
            .addCase(bulkRestoreItems.fulfilled, (state, action) => {
                const restoredIds = action.payload.results
                    .filter(r => r.status === 'success')
                    .map(r => r.id);
                state.items = state.items.filter(item => !restoredIds.includes(item.id));
                state.totalCount -= restoredIds.length;
            })
            .addCase(bulkPurgeItems.fulfilled, (state, action) => {
                state.items = state.items.filter(item => !action.payload.ids.includes(item.id));
                state.totalCount -= action.payload.ids.length;
            })
    },
});

export const { clearRecycleBinError, setRecycleBinPage } = recycleBinSlice.actions;
export default recycleBinSlice.reducer;
