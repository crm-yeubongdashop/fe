// Inventory item interface
export interface InventoryItem {
  id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
}

// Order item interface for new orders
export interface OrderItem {
  id: string;
  inventory_id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  subtotal: number;
}

// Form data interface for new orders
export interface OrderFormData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_ward: string;
  shipping_district: string;
  shipping_city: string;
  shipping_country: string;
  payment_method: string;
  status: 'shipment_requested' | 'packed' | 'picked' | 'delivering'| 'delivered' | 'return_processing' | 'returned' | 'canceled';
  notes: string;
  discount_amount: number;
  discount_reason: string;
  items: OrderItem[];
}

// Props for CustomerForm component
export interface CustomerFormProps {
  formData: OrderFormData;
  handleChange: (field: string, value: string | number) => void;
}

// Props for ShippingForm component
export interface ShippingFormProps {
  formData: OrderFormData;
  handleChange: (field: string, value: string | number) => void;
}

// Props for OrderItemsTable component
export interface OrderItemsTableProps {
  items: OrderItem[];
  handleItemQuantityChange: (itemId: string, quantity: number) => void;
  handleDeleteItem: (itemId: string) => void;
}

// Props for InventorySelector component
export interface InventorySelectorProps {
  inventoryAnchorEl: HTMLButtonElement | null;
  inventorySearch: string;
  filteredInventory: InventoryItem[];
  handleInventoryClose: () => void;
  handleInventorySearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddInventoryItem: (inventoryItem: InventoryItem) => void;
}

// Props for OrderSummary component
export interface OrderSummaryProps {
  subtotal: number;
  discount: number;
  total: number;
  formData: OrderFormData;
  handleChange: (field: string, value: string | number) => void;
} 