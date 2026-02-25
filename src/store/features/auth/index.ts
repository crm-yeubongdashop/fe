// Export types
export * from './types';

// Export slice
export { default as authReducer } from './slice';
export { setLoading, setError, loginSuccess, logout } from './slice';

// Export API
export { authApi, useRegisterMutation, useLoginMutation } from './api'; 