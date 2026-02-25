// Export types
export * from './types';

// Export slice
export { default as userReducer } from './slice';
export {
  setLoading,
  setError,
  setUsers,
  setSelectedUser,
  clearUsers,
  clearSelectedUser,
  resetState,
} from './slice';

// Export API
export { userApi } from './api';
export {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateTelegramIdMutation,
} from './api'; 