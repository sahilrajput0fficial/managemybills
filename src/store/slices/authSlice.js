import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../api/apiClient';

export const checkUserSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiClient.get('/auth/me');
      if (res.data.success && res.data.user) {
        return res.data.user;
      }
      return null;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Session check failed');
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      // Use the user data from the login response directly — no second /auth/me call needed.
      // checkUserSession() is already called on app startup in AppContent.
      if (res.data.success && res.data.user) {
        return res.data.user;
      }
      return null;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Login failed');
    }
  }
);

export const signup = createAsyncThunk(
  'auth/signup',
  async ({ name, email, password }, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiClient.post('/auth/signup', { name, email, password });
      if (res.data.success) {
        try {
          // Try to fetch session — may fail if email verification is required
          const userRes = await dispatch(checkUserSession()).unwrap();
          return userRes;
        } catch {
          // No session yet (email verification pending) — return signup user data so
          // the frontend can navigate to /verify-email instead of showing an error
          return res.data.user ?? null;
        }
      }
      return null;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Signup failed');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await apiClient.post('/auth/logout');
      return null;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Logout failed');
    }
  }
);

export const resendVerification = createAsyncThunk(
  'auth/resendVerification',
  async (email, { rejectWithValue }) => {
    try {
      const res = await apiClient.post('/auth/resend-verification', { email });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to resend verification');
    }
  }
);

const initialState = {
  user: null,
  loading: true,
  error: null,
  isEmailVerified: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Session
      .addCase(checkUserSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkUserSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isEmailVerified = !!(action.payload?.emailVerified || action.payload?.email_confirmed_at);
        state.loading = false;
        state.error = null;
      })
      .addCase(checkUserSession.rejected, (state, action) => {
        state.user = null;
        state.isEmailVerified = false;
        state.loading = false;
        // Not setting error here as session check failing might just mean not logged in
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isEmailVerified = !!(action.payload?.emailVerified || action.payload?.email_confirmed_at);
        state.loading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Signup
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isEmailVerified = !!(action.payload?.emailVerified || action.payload?.email_confirmed_at);
        state.loading = false;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isEmailVerified = false;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;

