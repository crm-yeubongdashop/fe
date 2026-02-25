// Order status types
export type OrderStatus = 'shipment_requested' | 'packed' | 'picked' | 'delivering' | 'delivered' | 'return_processing' | 'returned' | 'canceled';

// Order item interface
export interface OrderItemResponse {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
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

// Shipment interface
export interface ShipmentResponse {
  id: string;
  order_id: string;
  tracking_number: string;
  carrier: string;
  created_at: string;
  updated_at: string;
}

// Order detail interface
export interface OrderDetail {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_ward: string;
  shipping_district: string;
  shipping_city: string;
  shipping_country: string;
  address: string;
  payment_method: string;
  status: OrderStatus;
  notes: string;
  total: number;
  discount_amount: number;
  discount_reason: string;
  final_total: number;
  created_by: string;
  created_by_name: string;
  items: OrderItemResponse[];
  shipment: ShipmentResponse | null;
  created_at: string;
  updated_at: string;
}

// Inventory item interface
export interface InventoryItem {
  id: string;
  product_id: string;
  product_name: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
} 