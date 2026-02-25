import { useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useLoginMutation, useRegisterMutation } from '../store/features/auth/api';
import { logout, setError } from '../store/features/auth/slice';
import { LoginRequest, RegisterRequest } from '../store/features/auth/types';

// Define error response type
interface ErrorResponse {
  data?: {
    message?: string;
    [key: string]: unknown;
  };
  status?: number;
  [key: string]: unknown;
}

/**
 * Custom hook for authentication operations
 */
export const useAuth = () => {
  const dispatch = useAppDispatch();
  
  // Get auth state from Redux
  const { token, user, isAuthenticated, isLoading, error } = useAppSelector(state => state.auth);
  
  // Get login and register mutations
  const [loginMutation, { isLoading: isLoginLoading }] = useLoginMutation();
  const [registerMutation, { isLoading: isRegisterLoading }] = useRegisterMutation();
  
  /**
   * Login function
   */
  const login = useCallback(async (credentials: LoginRequest) => {
    try {
      dispatch(setError(null));
      const result = await loginMutation(credentials).unwrap();
      return { success: true, data: result };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error 
        ? err.message 
        : typeof err === 'object' && err !== null && 'data' in err 
          ? ((err as ErrorResponse).data?.message || 'Login failed')
          : 'Login failed';
      
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [loginMutation, dispatch]);
  
  /**
   * Register function
   */
  const register = useCallback(async (userData: RegisterRequest) => {
    try {
      dispatch(setError(null));
      const result = await registerMutation(userData).unwrap();
      return { success: true, data: result };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error 
        ? err.message 
        : typeof err === 'object' && err !== null && 'data' in err 
          ? ((err as ErrorResponse).data?.message || 'Registration failed')
          : 'Registration failed';
      
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    }
  }, [registerMutation, dispatch]);
  
  /**
   * Logout function
   */
  const logoutUser = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);
  
  /**
   * Clear error function
   */
  const clearError = useCallback(() => {
    dispatch(setError(null));
  }, [dispatch]);
  
  return {
    // State
    token,
    user,
    isAuthenticated,
    isLoading: isLoading || isLoginLoading || isRegisterLoading,
    error,
    
    // Actions
    login,
    register,
    logout: logoutUser,
    clearError,
  };
};

export default useAuth; 