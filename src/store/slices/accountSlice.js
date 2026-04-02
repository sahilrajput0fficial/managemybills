import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { accountService } from '../../features/auth/services/accountService';

export const fetchAccounts = createAsyncThunk(
    'accounts/fetchAccounts',
    async (companyId, { rejectWithValue }) => {
        try {
            const response = await accountService.getAccounts(companyId);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const createAccount = createAsyncThunk(
    'accounts/createAccount',
    async (accountData, { rejectWithValue }) => {
        try {
            const response = await accountService.createAccount(accountData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const updateAccount = createAsyncThunk(
    'accounts/updateAccount',
    async ({ id, updates }, { rejectWithValue }) => {
        try {
            const response = await accountService.updateAccount(id, updates);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const deleteAccount = createAsyncThunk(
    'accounts/deleteAccount',
    async (id, { rejectWithValue }) => {
        try {
            await accountService.deleteAccount(id);
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

const initialState = {
    accounts: [],
    loading: false,
    error: null,
};

const accountSlice = createSlice({
    name: 'accounts',
    initialState,
    reducers: {
        clearAccountError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch Accounts
            .addCase(fetchAccounts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAccounts.fulfilled, (state, action) => {
                state.loading = false;
                state.accounts = action.payload;
            })
            .addCase(fetchAccounts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Account
            .addCase(createAccount.fulfilled, (state, action) => {
                state.accounts.unshift(action.payload);
            })
            // Update Account
            .addCase(updateAccount.fulfilled, (state, action) => {
                const index = state.accounts.findIndex(a => a.id === action.payload.id);
                if (index !== -1) {
                    state.accounts[index] = action.payload;
                }
            })
            // Delete Account
            .addCase(deleteAccount.fulfilled, (state, action) => {
                state.accounts = state.accounts.filter(a => a.id !== action.payload);
            });
    }
});

export const { clearAccountError } = accountSlice.actions;

// Selectors
export const selectAllAccounts = (state) => state.accounts.accounts;
export const selectAccountsLoading = (state) => state.accounts.loading;
export const selectAccountsError = (state) => state.accounts.error;

export default accountSlice.reducer;

