import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { companyService } from '../../features/companies/services/companyService';

const DEMO_COMPANY = {
  id: "default",
  name: "Demo Company",
  gstin: "27AABCU1234F1Z1",
  address: "New Business Address, Default City",
  logoUrl: null,
  type: "Retail",
  currency: "INR",
  financialYearStart: "2026-04-01",
  invoice_settings: {
    templateId: 'modern',
    visibility: {
      logo: true,
      businessDetails: true,
      taxSummary: true,
      upiQr: false,
      terms: true,
      notes: true
    }
  }
};

export const fetchCompanies = createAsyncThunk(
  'company/fetchCompanies',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      if (!auth.user) return [];

      const response = await companyService.getCompanies();
      const fetchedCompanies = response?.data || response || [];
      return Array.isArray(fetchedCompanies) ? fetchedCompanies : [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to fetch companies');
    }
  }
);

export const createCompany = createAsyncThunk(
  'company/createCompany',
  async (companyData, { rejectWithValue }) => {
    try {
      const response = await companyService.createCompany(companyData);
      return response?.data || response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to create company');
    }
  }
);

export const updateCompany = createAsyncThunk(
  'company/updateCompany',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const result = await companyService.updateCompany(id, updates);
      return result?.data || result;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update company');
    }
  }
);

const initialState = {
  companies: [DEMO_COMPANY],
  activeCompanyId: localStorage.getItem('activeCompanyId') || DEMO_COMPANY.id,
  loading: false,
  error: null,
};

const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    setActiveCompanyId: (state, action) => {
      state.activeCompanyId = action.payload;
      if (action.payload) {
        localStorage.setItem('activeCompanyId', action.payload);
      } else {
        localStorage.removeItem('activeCompanyId');
      }
    },
    addCompanyLocal: (state, action) => {
      state.companies.push(action.payload);
      state.activeCompanyId = action.payload._id || action.payload.id;
      localStorage.setItem('activeCompanyId', state.activeCompanyId);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.companies = action.payload.length > 0 ? action.payload : [DEMO_COMPANY];
        state.loading = false;
        
        // Ensure activeCompanyId is valid
        const activeId = state.activeCompanyId;
        const activeExists = state.companies.find(c => (c._id === activeId || c.id === activeId));
        if (!activeExists && state.companies.length > 0) {
            state.activeCompanyId = state.companies[0]._id || state.companies[0].id;
            localStorage.setItem('activeCompanyId', state.activeCompanyId);
        }
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        const updated = action.payload;
        const id = updated._id || updated.id;
        state.companies = state.companies.map(c => 
          (c._id === id || c.id === id) ? { ...c, ...updated } : c
        );
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        const newCompany = action.payload;
        state.companies.push(newCompany);
        state.activeCompanyId = newCompany._id || newCompany.id;
        localStorage.setItem('activeCompanyId', state.activeCompanyId);
      });
  },
});

export const { setActiveCompanyId, addCompanyLocal } = companySlice.actions;

// Selectors
export const selectActiveCompany = (state) => {
    const { companies, activeCompanyId } = state.company;
    return companies.find(c => c._id === activeCompanyId || c.id === activeCompanyId) || companies[0] || DEMO_COMPANY;
};

export default companySlice.reducer;

