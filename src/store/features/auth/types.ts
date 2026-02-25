// Auth state types
export interface AuthState {
  token: string | null;
  user: {
    id: string | null;
    username: string | null;
    email: string | null;
    roles: string[] | null;
  };
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Auth API request types
export interface RegisterRequest {
  email?: string;
  phone?: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

// Auth API response types
export interface RegisterResponse {
  success: boolean;
  message: string;
  user_id: string;
  username: string;
  email: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    roles: string[];
  };
} 