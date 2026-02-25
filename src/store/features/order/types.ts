// API response types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  status: number | string;
  data: {
    success: boolean;
    message: string;
    error: string;
  };
}

// Order status type
export type OrderStatus = 
  | 'shipment_requested'
  | 'packed'
  | 'picked'
  | 'delivering'
  | 'delivered'
  | 'return_processing'
  | 'returned'
  | 'canceled';

// Order state types
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  inventory_id: string;
  size: string;
  color: string;
  price_id: string;
  price: number;
  currency: string;
  quantity: number;
  subtotal: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OrderShipment {
  id: string;
  order_id: string;
  tracking_number: string;
  carrier: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_ward: string;
  shipping_district: string;
  shipping_city: string;
  shipping_country: string;
  payment_method: string;
  status: string;
  notes: string;
  total: number;
  discount_amount: number;
  discount_reason: string;
  final_total: number;
  created_by: string;
  created_by_name: string;
  items: OrderItem[];
  shipment: OrderShipment | null;
  created_at: string;
  updated_at: string;
}

export interface OrderState {
  orders: Order[];
  selectedOrder: Order | null;
  isLoading: boolean;
  error: string | null;
}

// Order API request types
export interface GetOrdersParams {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  phone_number?: string;
  created_by?: string;
  from_date?: string;
  to_date?: string;
}

// Order item info for creating orders
export interface OrderItemInfo {
  inventory_id: string;
  quantity: number;
}

// Add order item request type
export interface AddOrderItemRequest {
  inventory_id: string;
  quantity: number;
}

// Create order request type
export interface CreateOrderRequest {
  payment_method: string;
  status: OrderStatus;
  notes?: string;
  discount_amount?: number;
  discount_reason?: string;
  items: OrderItemInfo[];
  shipping_address: string;
  shipping_ward: string;
  shipping_district: string;
  shipping_city: string;
  shipping_country: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
}

// Update order details request type
export interface UpdateOrderDetailsRequest {
  payment_method?: string;
  notes?: string;
  discount_amount?: number;
  discount_reason?: string;
  shipping_address?: string;
  shipping_ward?: string;
  shipping_district?: string;
  shipping_city?: string;
  shipping_country?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
}

// Update order status request type
export interface UpdateOrderStatusRequest {
  status: string;
}

// Update shipment request type
export interface UpdateShipmentRequest {
  tracking_number: string;
  carrier: string;
}

// Update order item request type
export interface UpdateOrderItemRequest {
  quantity: number;
}

// Order API response types
export interface GetOrdersResponse {
  success: boolean;
  message: string;
  data: Order[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Add new response type for getting order by tracking number
export interface GetOrderByTrackingResponse {
  success: boolean;
  message: string;
  data: Order;
} 