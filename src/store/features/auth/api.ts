import { baseApi } from '../../baseApi';
import { loginSuccess } from './slice';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from './types';

// Create the auth API slice
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Register endpoint
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    
    // Login endpoint
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      // Transform the response and dispatch the loginSuccess action
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          
          // Dispatch the loginSuccess action with the token and user data
          dispatch(
            loginSuccess({
              token: data.token,
              user: {
                id: data.user.id,
                username: data.user.username,
                email: data.user.email,
                roles: data.user.roles,
              },
            })
          );
        } catch {
          // Error handling is done by the component using the hook
        }
      },
    }),
  }),
});

// Export the generated hooks
export const { useRegisterMutation, useLoginMutation } = authApi; 