import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState } from './types';

// Get persisted auth state from localStorage
const getPersistedAuthState = (): Partial<AuthState> => {
  try {
    const persistedState = localStorage.getItem('authState');
    if (persistedState) {
      return JSON.parse(persistedState);
    }
  } catch (error) {
    console.error('Error loading auth state from localStorage:', error);
  }
  return {};
};

// Define the initial state with persisted values
const initialState: AuthState = {
  token: null,
  user: {
    id: null,
    username: null,
    email: null,
    roles: null,
  },
  isAuthenticated: false,
  isLoading: false,
  error: null,
  ...getPersistedAuthState(), // Merge persisted state
};

// Create the auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Set the loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    // Set the error state
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Set the authenticated state after successful login
    loginSuccess: (state, action: PayloadAction<{ token: string; user: AuthState['user'] }>) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      
      // Persist auth state to localStorage
      try {
        localStorage.setItem('authState', JSON.stringify({
          token: state.token,
          user: state.user,
          isAuthenticated: true,
        }));
      } catch (error) {
        console.error('Error saving auth state to localStorage:', error);
      }
    },
    
    // Clear the auth state after logout
    logout: (state) => {
      state.token = null;
      state.user = {
        id: null,
        username: null,
        email: null,
        roles: null,
      };
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      
      // Remove auth state from localStorage
      try {
        localStorage.removeItem('authState');
      } catch (error) {
        console.error('Error removing auth state from localStorage:', error);
      }
    },
  },
});

// Export the actions
export const { setLoading, setError, loginSuccess, logout } = authSlice.actions;

// Export the reducer
export default authSlice.reducer; 