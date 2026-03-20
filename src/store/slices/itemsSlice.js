import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { itemsService } from '../../api/itemsService';

export const fetchCategories = createAsyncThunk(
    'items/fetchCategories',
    async (arg, { rejectWithValue }) => {
        try {
            const companyId = typeof arg === 'string' ? arg : arg.companyId;
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getCategories(page, limit, companyId, search);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch categories');
        }
    }
);

export const addCategory = createAsyncThunk(
    'items/addCategory',
    async (categoryData, { rejectWithValue }) => {
        try {
            const response = await itemsService.addCategory(categoryData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add category');
        }
    }
);

const initialState = {
    categories: [],
    totalItems: 0,
    currentPage: 1,
    loading: false,
    error: null,
};

const itemsSlice = createSlice({
    name: 'items',
    initialState,
    reducers: {
        clearItemsError: (state) => {
            state.error = null;
        },
        setCurrentPage: (state, action) => {
            state.currentPage = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.categories = action.payload.items;
                state.totalItems = action.payload.totalCount;
                state.currentPage = action.payload.currentPage;
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addCategory.fulfilled, (state, action) => {
                state.loading = false;
                state.categories.unshift(action.payload);
                state.totalItems++;
            });
    },
});

export const { clearItemsError, setCurrentPage } = itemsSlice.actions;
export default itemsSlice.reducer;
