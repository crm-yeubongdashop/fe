import { baseApi } from '../../baseApi';
import { setNotifications, setLoading, setError } from './slice';
import {
  GetNotificationsParams,
  GetNotificationsResponse,
  MarkAllAsReadResponse,
  MarkAsReadResponse,
} from './types';

// Create the notification API slice
export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all notifications with pagination and filters
    getNotifications: builder.query<GetNotificationsResponse, GetNotificationsParams>({
      query: (params) => ({
        url: '/admin/notifications',
        method: 'GET',
        params,
      }),
      providesTags: ['Notification'],
      // Transform the response and update the notification state
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        dispatch(setLoading(true));
        try {
          const { data } = await queryFulfilled;
          dispatch(setNotifications(data.data));
          dispatch(setError(null));
        } catch (err) {
          dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch notifications'));
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),
    
    // Get unread notifications
    getUnreadNotifications: builder.query<GetNotificationsResponse, GetNotificationsParams>({
      query: (params) => ({
        url: '/admin/notifications/unread',
        method: 'GET',
        params,
      }),
      providesTags: ['Notification'],
      // Transform the response and update the notification state
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        dispatch(setLoading(true));
        try {
          const { data } = await queryFulfilled;
          dispatch(setNotifications(data.data));
          dispatch(setError(null));
        } catch (err) {
          dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch unread notifications'));
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),
    
    // Mark a notification as read
    markAsRead: builder.mutation<MarkAsReadResponse, string>({
      query: (id) => ({
        url: `/admin/notifications/${id}/read`,
        method: 'PUT',
      }),
      invalidatesTags: ['Notification'],
    }),
    
    // Mark all notifications as read
    markAllAsRead: builder.mutation<MarkAllAsReadResponse, void>({
      query: () => ({
        url: '/admin/notifications/read-all',
        method: 'PUT',
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

// Export the generated hooks
export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationApi; 