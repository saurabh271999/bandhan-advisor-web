import { storageConstants } from '@/constants/storageConstants';
import { AuthState, User } from '@/types/auth';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearStorage, loadFromStorage } from '../storageUtils';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      clearStorage(); // Clear async storage
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    loadUser: (state, action: PayloadAction<{ user: User; token: string } | null>) => {
      if (action.payload) {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      } else {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  updateUser,
  loadUser,
  clearError,
  setLoading
} = userSlice.actions;

export default userSlice.reducer;

export const initializeUser = () => async (dispatch: any) => {
  try {
    const user = await loadFromStorage(storageConstants.USER);
    const token = await loadFromStorage(storageConstants.ACCESS_TOKEN);

    if (user && token) {
      // Set token in API client
      const { default: apiClient } = await import('@/hooks/apiClient');
      await apiClient.setAuthToken(token);

      // Load user into Redux store
      dispatch(loadUser({ user, token }));

      // Verify token is still valid by fetching user profile
      try {
        const { apiUrls } = await import('@/apis/apis');
        const response = await apiClient.get(apiUrls.mobileAuth.getProfile) as any;
        if (response.data?.user) {
          // Update user data if needed
          dispatch(updateUser(response.data.user));
        }
      } catch (error) {
        // Token is invalid, clear stored data
        console.log('Token validation failed, clearing stored data');
        await clearStorage();
        dispatch(loadUser(null));
      }
    } else {
      dispatch(loadUser(null));
    }
  } catch (error) {
    console.error('Error initializing user:', error);
    dispatch(loadUser(null));
  }
};
