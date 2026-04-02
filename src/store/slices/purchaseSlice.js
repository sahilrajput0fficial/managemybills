import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { purchaseService } from '../../features/purchase_bills/services/purchaseService';

export const fetchPurchaseBills = createAsyncThunk(
    'purchase/fetchBills',
    async ({ page, limit, search, companyId, supplierId }, { rejectWithValue }) => {
        try {
            console.log(supplierId);
            
            const response = await purchaseService.getPurchaseBills(page, limit, search, supplierId);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const createPurchaseBill = createAsyncThunk(
    'purchase/createBill',
    async (billData, { rejectWithValue }) => {
        try {
            const response = await purchaseService.createPurchaseBill(billData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchPurchaseBillById = createAsyncThunk(
    'purchase/fetchBillById',
    async (id, { rejectWithValue }) => {
        try {
            const response = await purchaseService.getPurchaseBillById(id);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchPurchaseOrders = createAsyncThunk(
    'purchase/fetchOrders',
    async ({ page, limit, search }, { rejectWithValue }) => {
        try {
            const response = await purchaseService.getPurchaseOrders(page, limit, search);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const createPurchaseOrder = createAsyncThunk(
    'purchase/createOrder',
    async (orderData, { rejectWithValue }) => {
        try {
            const response = await purchaseService.createPurchaseOrder(orderData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchPurchaseReturns = createAsyncThunk(
    'purchase/fetchReturns',
    async ({ page, limit, search }, { rejectWithValue }) => {
        try {
            const response = await purchaseService.getPurchaseReturns(page, limit, search);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const createPurchaseReturn = createAsyncThunk(
    'purchase/createReturn',
    async (returnData, { rejectWithValue }) => {
        try {
            const response = await purchaseService.createPurchaseReturn(returnData);
            return response;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);


const initialState = {
    bills: { items: [], totalItems: 0, loading: false, error: null },
    orders: { items: [], totalItems: 0, loading: false, error: null },
    returns: { items: [], totalItems: 0, loading: false, error: null },
};

const purchaseSlice = createSlice({
    name: 'purchase',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Bills
            .addCase(fetchPurchaseBills.pending, (state) => { state.bills.loading = true; })
            .addCase(fetchPurchaseBills.fulfilled, (state, action) => {
                state.bills.loading = false;
                state.bills.items = action.payload.items;
                state.bills.totalItems = action.payload.totalCount;
            })
            .addCase(fetchPurchaseBills.rejected, (state, action) => {
                state.bills.loading = false;
                state.bills.error = action.payload;
            })
            // Orders
            .addCase(fetchPurchaseOrders.pending, (state) => { state.orders.loading = true; })
            .addCase(fetchPurchaseOrders.fulfilled, (state, action) => {
                state.orders.loading = false;
                state.orders.items = action.payload.items;
                state.orders.totalItems = action.payload.totalCount;
            })
            .addCase(fetchPurchaseOrders.rejected, (state, action) => {
                state.orders.loading = false;
                state.orders.error = action.payload;
            })
            // Returns
            .addCase(fetchPurchaseReturns.pending, (state) => { state.returns.loading = true; })
            .addCase(fetchPurchaseReturns.fulfilled, (state, action) => {
                state.returns.loading = false;
                state.returns.items = action.payload.items;
                state.returns.totalItems = action.payload.totalCount;
            })
            .addCase(fetchPurchaseReturns.rejected, (state, action) => {
                state.returns.loading = false;
                state.returns.error = action.payload;
            });
    }
});

export default purchaseSlice.reducer;

