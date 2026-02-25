import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from '../store/features/notification/api';
import { RootState } from '../store';
import { GetNotificationsParams } from '../store/features/notification/types';

// Define error types for better type checking
interface ApiError {
  data?: { 
    message?: string;
    error?: string;
  };
  error?: string;
  message?: string;
}

/**
 * Custom hook for managing notifications
 * This hook centralizes all notification-related API calls and state management
 */
export const useNotifications = (params: GetNotificationsParams = {}) => {
  // Local state for loading and error handling
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Get notifications state from Redux
  const { notifications, unreadCount, isLoading } = useSelector(
    (state: RootState) => state.notification
  );

  // RTK Query hooks
  const notificationsQuery = useGetNotificationsQuery(params);
  const unreadNotificationsQuery = useGetUnreadNotificationsQuery(
    { ...params, unread_only: true },
    { skip: !params.unread_only }
  );
  
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  // Set a temporary success message that clears after 3 seconds
  const setTempSuccessMessage = useCallback((message: string) => {
    setSuccessMessage(message);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
  }, []);

  /**
   * Helper function to handle errors
   */
  const handleError = useCallback((error: unknown) => {
    let message = 'An unexpected error occurred';
    setSuccessMessage(null);
    
    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'object' && error !== null) {
      const apiError = error as ApiError;
      message = apiError.data?.message || apiError.error || apiError.message || message;
    }
    
    setErrorMessage(message);
    console.error('API Error:', error);
    throw error;
  }, []);

  /**
   * Mark a notification as read
   */
  const handleMarkAsRead = useCallback(async (id: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await markAsRead(id).unwrap();
      setTempSuccessMessage('Notification marked as read');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [markAsRead, handleError, setTempSuccessMessage]);

  /**
   * Mark all notifications as read
   */
  const handleMarkAllAsRead = useCallback(async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await markAllAsRead().unwrap();
      setTempSuccessMessage('All notifications marked as read');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [markAllAsRead, handleError, setTempSuccessMessage]);

  /**
   * Clear any error messages
   */
  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  /**
   * Clear success message
   */
  const clearSuccess = useCallback(() => {
    setSuccessMessage(null);
  }, []);

  // Refetch notifications if unreadCount changes
  useEffect(() => {
    // Only refetch once when unreadCount becomes 0 while viewing unread notifications
    if (unreadCount === 0 && params.unread_only && !isLoading) {
      // Use a timeout to prevent multiple rapid requests
      const timer = setTimeout(() => {
        notificationsQuery.refetch();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [unreadCount, params.unread_only, notificationsQuery, isLoading]);

  return {
    // State
    isSubmitting,
    errorMessage,
    successMessage,
    clearError,
    clearSuccess,
    
    // Notifications data
    notifications,
    unreadCount,
    isLoading,
    
    // Query results
    refetchNotifications: notificationsQuery.refetch,
    refetchUnreadNotifications: unreadNotificationsQuery.refetch,
    
    // Mutation handlers
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
}; 