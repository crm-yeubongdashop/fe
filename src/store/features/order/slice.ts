import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderState } from './types';

// Define the initial state
const initialState: OrderState = {
  orders: [],
  selectedOrder: null,
  isLoading: false,
  error: null,
};

// Create the order slice
const orderSlice = createSlice({
  name: 'order',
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
    
    // Set the selected order
    setSelectedOrder: (state, action: PayloadAction<Order | null>) => {
      state.selectedOrder = action.payload;
    },
    
    // Clear the selected order
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
});

// Export the actions
export const {
  setLoading,
  setError,
  setSelectedOrder,
  clearSelectedOrder,
} = orderSlice.actions;

// Export the reducer
export default orderSlice.reducer; 