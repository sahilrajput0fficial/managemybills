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
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      if (res.data.success && res.data.user) {
        // The login endpoint now returns the enriched user with plan.
        // We still call checkUserSession as a safety net to guarantee plan
        // is always in Redux (handles any edge cases or old cached responses).
        try {
          const fullUser = await dispatch(checkUserSession()).unwrap();
          return fullUser;
        } catch {
          // Fall back to the login response user if session check fails
          return res.data.user;
        }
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

export const updateProfileImage = createAsyncThunk(
  'auth/updateProfileImage',
  async (avatarUrl, { rejectWithValue }) => {
    try {
      const res = await apiClient.put('/auth/profile-image', { avatarUrl });
      return res.data.user; // { id, name, email, avatarUrl, updatedAt }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message || 'Failed to update profile image');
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
      })
      // Update Profile Image
      .addCase(updateProfileImage.fulfilled, (state, action) => {
        if (state.user && action.payload?.avatarUrl !== undefined) {
          state.user = { ...state.user, avatarUrl: action.payload.avatarUrl };
        }
      })
      .addCase(updateProfileImage.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;

