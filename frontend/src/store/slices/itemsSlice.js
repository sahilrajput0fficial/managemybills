import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { itemsService } from '../../features/inventory/services/itemsService';

export const fetchCategories = createAsyncThunk(
    'items/fetchCategories',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getCategories(page, limit, search);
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

export const fetchBrands = createAsyncThunk(
    'items/fetchBrands',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getBrands(page, limit, search);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch brands');
        }
    }
);

export const addBrand = createAsyncThunk(
    'items/addBrand',
    async (brandData, { rejectWithValue }) => {
        try {
            const response = await itemsService.addBrand(brandData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add brand');
        }
    }
);

export const fetchUnits = createAsyncThunk(
    'items/fetchUnits',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getUnits(page, limit, search);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch units');
        }
    }
);

export const addUnit = createAsyncThunk(
    'items/addUnit',
    async (unitData, { rejectWithValue }) => {
        try {
            const response = await itemsService.addUnit(unitData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add unit');
        }
    }
);

export const fetchModels = createAsyncThunk(
    'items/fetchModels',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getModels(page, limit, search);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch models');
        }
    }
);

export const addModel = createAsyncThunk(
    'items/addModel',
    async (modelData, { rejectWithValue }) => {
        try {
            const response = await itemsService.addModel(modelData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add model');
        }
    }
);

export const fetchItems = createAsyncThunk(
    'items/fetchItems',
    async (arg, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '' } = typeof arg === 'object' ? arg : {};
            const response = await itemsService.getItems(page, limit, search);
            return { ...response, currentPage: page };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch items');
        }
    }
);

export const addItem = createAsyncThunk(
    'items/addItem',
    async (itemData, { rejectWithValue }) => {
        try {
            const response = await itemsService.addItem(itemData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add item');
        }
    }
);

export const deleteItem = createAsyncThunk(
    'items/deleteItem',
    async (id, { rejectWithValue }) => {
        try {
            await itemsService.deleteItem(id);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete item');
        }
    }
);

const initialState = {
    categories: [],
    totalItems: 0,
    currentPage: 1,
    brands: [],
    totalBrands: 0,
    currentBrandPage: 1,
    units: [],
    totalUnits: 0,
    currentUnitPage: 1,
    models: [],
    totalModels: 0,
    currentModelPage: 1,
    products: [],
    totalProducts: 0,
    currentProductsPage: 1,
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
        },
        setCurrentBrandPage: (state, action) => {
            state.currentBrandPage = action.payload;
        },
        setCurrentUnitPage: (state, action) => {
            state.currentUnitPage = action.payload;
        },
        setCurrentModelPage: (state, action) => {
            state.currentModelPage = action.payload;
        },
        setCurrentProductsPage: (state, action) => {
            state.currentProductsPage = action.payload;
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
            })
            .addCase(fetchBrands.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchBrands.fulfilled, (state, action) => {
                state.loading = false;
                state.brands = action.payload.items;
                state.totalBrands = action.payload.totalCount;
                state.currentBrandPage = action.payload.currentPage;
            })
            .addCase(fetchBrands.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addBrand.fulfilled, (state, action) => {
                state.loading = false;
                state.brands.unshift(action.payload);
                state.totalBrands++;
            })
            .addCase(fetchUnits.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchUnits.fulfilled, (state, action) => {
                state.loading = false;
                state.units = action.payload.items;
                state.totalUnits = action.payload.totalCount;
                state.currentUnitPage = action.payload.currentPage;
            })
            .addCase(fetchUnits.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addUnit.fulfilled, (state, action) => {
                state.loading = false;
                state.units.unshift(action.payload);
                state.totalUnits++;
            })
            .addCase(fetchModels.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchModels.fulfilled, (state, action) => {
                state.loading = false;
                state.models = action.payload.items;
                state.totalModels = action.payload.totalCount;
                state.currentModelPage = action.payload.currentPage;
            })
            .addCase(fetchModels.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addModel.fulfilled, (state, action) => {
                state.loading = false;
                state.models.unshift(action.payload);
                state.totalModels++;
            })
            .addCase(fetchItems.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchItems.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.items;
                state.totalProducts = action.payload.totalCount;
                state.currentProductsPage = action.payload.currentPage;
            })
            .addCase(fetchItems.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addItem.fulfilled, (state, action) => {
                state.loading = false;
                state.products.unshift(action.payload);
                state.totalProducts++;
            })
            .addCase(deleteItem.fulfilled, (state, action) => {
                state.products = state.products.filter(item => item.id !== action.payload);
                state.totalProducts--;
            });
    },
});

export const { clearItemsError, setCurrentPage, setCurrentBrandPage, setCurrentUnitPage, setCurrentModelPage, setCurrentProductsPage } = itemsSlice.actions;
export default itemsSlice.reducer;

