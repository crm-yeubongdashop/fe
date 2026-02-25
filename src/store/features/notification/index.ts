// Export types
export * from './types';

// Export slice
export { default as notificationReducer } from './slice';
export {
  setLoading,
  setError,
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
} from './slice';

// Export API
export { notificationApi } from './api';
export {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from './api'; 