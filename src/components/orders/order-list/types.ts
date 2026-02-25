import { SelectChangeEvent } from '@mui/material';
import { OrderStatus as BaseOrderStatus } from '../../../store/features/order/types';

// Re-export the OrderStatus type from the store
export type OrderStatus = BaseOrderStatus;

// Order item interface
export interface OrderItemResponse {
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

// Props for OrdersTable component
export interface OrdersTableProps {
  orders: OrderDetail[];
  page: number;
  rowsPerPage: number;
  totalCount: number;
  handleChangePage: (event: unknown, newPage: number) => void;
  handleChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleRowClick: (orderId: string) => void;
  handleDeleteOrder: (event: React.MouseEvent, orderId: string) => void;
  handleUpdateStatus: (orderId: string, status: OrderStatus) => void;
  handleUpdateDetails: (orderId: string, field: string, value: string) => void;
  handleUpdateShipment: (orderId: string, field: string, value: string) => void;
  handleUpdateOrderItem: (itemId: string, quantity: number) => void;
  handleDeleteOrderItem: (itemId: string) => void;
}

// Props for OrdersToolbar component
export interface OrdersToolbarProps {
  searchQuery: string;
  statusFilter: string;
  handleSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleStatusFilterChange: (event: SelectChangeEvent) => void;
  handleAddOrderClick: () => void;
} 