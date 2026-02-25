// Notification state types
export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  redirect_url?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

// Notification API request types
export interface GetNotificationsParams {
  page?: number;
  page_size?: number;
  unread_only?: boolean;
}

// Notification API response types
export interface GetNotificationsResponse {
  success: boolean;
  message: string;
  data: Notification[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface MarkAsReadResponse {
  success: boolean;
  message: string;
  notification: Notification;
}

export interface MarkAllAsReadResponse {
  success: boolean;
  message: string;
} 