import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from './index';

// Define the base URL from environment variables or fallback to default
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create a base query with authentication header
export const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    // Get the token from the auth state
    const state = getState() as RootState;
    // Access token safely with optional chaining
    const token = state?.auth?.token;
    
    // If we have a token, add it to the headers
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  },
});

// Create a base API that can be extended by other API slices
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  endpoints: () => ({}),
  tagTypes: [
    'Product', 
    'Order', 
    'OrderDetails', 
    'OrderItem', 
    'OrderItems', 
    'OrderShipment', 
    'Notification', 
    'User'
  ],
}); 