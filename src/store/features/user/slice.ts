import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, UserState } from './types';

// Initial state
const initialState: UserState = {
  users: [],
  selectedUser: null,
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0,
};

// Create the user slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    // Set error state
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Set users list and pagination data
    setUsers: (state, action: PayloadAction<{
      users: User[],
      total: number,
      page: number,
      pageSize: number,
      totalPages: number
    }>) => {
      state.users = action.payload.users;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.pageSize = action.payload.pageSize;
      state.totalPages = action.payload.totalPages;
    },
    
    // Set selected user
    setSelectedUser: (state, action: PayloadAction<User | null>) => {
      state.selectedUser = action.payload;
    },
    
    // Clear users
    clearUsers: (state) => {
      state.users = [];
      state.total = 0;
      state.page = 1;
      state.totalPages = 0;
    },
    
    // Clear selected user
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
    
    // Reset state
    resetState: () => initialState,
  },
});

// Export actions
export const {
  setLoading,
  setError,
  setUsers,
  setSelectedUser,
  clearUsers,
  clearSelectedUser,
  resetState,
} = userSlice.actions;

// Export reducer
export default userSlice.reducer; 