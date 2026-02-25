// User feature types

// Address type
export interface Address {
  id: string;
  user_id?: string;
  guest_id?: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  country: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

// User detail type (updated to match API response)
export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  is_active: boolean;
  telegram_id?: number;
  roles: string[];
  created_at: string;
  updated_at: string;
}

// Guest detail type
export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
  created_at: string;
  updated_at: string;
}

// Single user response type (new)
export interface SingleUserResponse {
  success: boolean;
  message: string;
  data: User;
}

// Users response type (updated to match API response)
export interface UsersResponse {
  success: boolean;
  message: string;
  users: User[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// User state type
export interface UserState {
  users: User[];
  selectedUser: User | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Pagination params
export interface PaginationParams {
  page?: number;
  page_size?: number;
}

// Telegram ID update request
export interface UpdateTelegramIdRequest {
  telegram_id: number;
}

// Telegram ID update response
export interface UpdateTelegramIdResponse {
  success: boolean;
  message: string;
  data: User;
} 