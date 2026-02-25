import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { UsersResponse, SingleUserResponse, PaginationParams, UpdateTelegramIdRequest, UpdateTelegramIdResponse } from './types';
import { RootState } from '../../index';

// Get the base URL from environment variables or fallback to default
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create the API
export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      // Get the token from the auth state
      const token = (getState() as RootState).auth.token;
      
      // If we have a token, add it to the headers
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      
      return headers;
    },
  }),
  tagTypes: ['Users', 'User'],
  endpoints: (builder) => ({
    // Get users with pagination
    getUsers: builder.query<UsersResponse, PaginationParams>({
      query: (params = {}) => {
        const { page = 1, page_size = 10 } = params;
        return {
          url: '/users',
          params: { page, page_size },
        };
      },
      providesTags: (result) => 
        result
          ? [
              ...result.users.map(({ id }) => ({ type: 'Users' as const, id })),
              { type: 'Users', id: 'LIST' },
            ]
          : [{ type: 'Users', id: 'LIST' }],
    }),
    
    // Get user by ID (updated to use SingleUserResponse)
    getUserById: builder.query<SingleUserResponse, string>({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
      transformResponse: (response: SingleUserResponse) => response,
    }),
    
    // Update user's Telegram ID
    updateTelegramId: builder.mutation<UpdateTelegramIdResponse, { id: string; data: UpdateTelegramIdRequest }>({
      query: ({ id, data }) => ({
        url: `/users/${id}/telegram`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'User', id },
        { type: 'Users', id: 'LIST' },
      ],
    }),
    
    // Additional endpoints can be added here as needed
    // For example: createUser, updateUser, deleteUser, etc.
  }),
});

// Export hooks
export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateTelegramIdMutation,
} = userApi; 