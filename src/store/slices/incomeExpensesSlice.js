import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { incomeExpensesService } from '../../features/income_expenses/services/incomeExpensesService';

// Thunks for Categories
export const fetchCategories = createAsyncThunk(
  'incomeExpenses/fetchCategories',
  async (type, { rejectWithValue }) => {
    try {
      const response = await incomeExpensesService.getCategories(type);
      return { type, data: response };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch categories');
    }
  }
);

export const addCategory = createAsyncThunk(
  'incomeExpenses/addCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await incomeExpensesService.createCategory(categoryData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add category');
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'incomeExpenses/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await incomeExpensesService.deleteCategory(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete category');
    }
  }
);

// Thunks for Income/Expense Entries
export const fetchEntries = createAsyncThunk(
  'incomeExpenses/fetchEntries',
  async (type, { rejectWithValue }) => {
    try {
      const response = await incomeExpensesService.getEntries(type);
      return { type, data: response };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch entries');
    }
  }
);

export const addEntry = createAsyncThunk(
  'incomeExpenses/addEntry',
  async (entryData, { rejectWithValue }) => {
    try {
      const response = await incomeExpensesService.createEntry(entryData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to add entry');
    }
  }
);

export const deleteEntry = createAsyncThunk(
  'incomeExpenses/deleteEntry',
  async (id, { rejectWithValue }) => {
    try {
      await incomeExpensesService.deleteEntry(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to delete entry');
    }
  }
);

const initialState = {
  incomeCategories: [],
  expenseCategories: [],
  incomeEntries: [],
  expenseEntries: [],
  loading: false,
  error: null,
};

const incomeExpensesSlice = createSlice({
  name: 'incomeExpenses',
  initialState,
  reducers: {
    clearIncomeExpenseError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.type === 'Income') {
          state.incomeCategories = action.payload.data;
        } else if (action.payload.type === 'Expense') {
          state.expenseCategories = action.payload.data;
        }
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Category
      .addCase(addCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(addCategory.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.type === 'Income') {
          state.incomeCategories.push(action.payload);
        } else if (action.payload.type === 'Expense') {
          state.expenseCategories.push(action.payload);
        }
      })
      .addCase(addCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Category
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.incomeCategories = state.incomeCategories.filter(c => c.id !== action.payload);
        state.expenseCategories = state.expenseCategories.filter(c => c.id !== action.payload);
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Entries
      .addCase(fetchEntries.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchEntries.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.type === 'Income') {
          state.incomeEntries = action.payload.data;
        } else if (action.payload.type === 'Expense') {
          state.expenseEntries = action.payload.data;
        }
      })
      .addCase(fetchEntries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Entry
      .addCase(addEntry.pending, (state) => {
        state.loading = true;
      })
      .addCase(addEntry.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.type === 'Income') {
          state.incomeEntries.unshift(action.payload);
        } else if (action.payload.type === 'Expense') {
          state.expenseEntries.unshift(action.payload);
        }
      })
      .addCase(addEntry.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Entry
      .addCase(deleteEntry.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteEntry.fulfilled, (state, action) => {
        state.loading = false;
        state.incomeEntries = state.incomeEntries.filter(e => e.id !== action.payload);
        state.expenseEntries = state.expenseEntries.filter(e => e.id !== action.payload);
      })
      .addCase(deleteEntry.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearIncomeExpenseError } = incomeExpensesSlice.actions;
export default incomeExpensesSlice.reducer;
