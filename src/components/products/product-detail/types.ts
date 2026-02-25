// Product image interface
export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  filename: string;
  is_primary: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// Product inventory interface
export interface ProductInventory {
  id: string;
  product_id: string;
  size?: string;
  color?: string;
  quantity: number;
  location: string;
  created_at: string;
  updated_at: string;
}

// Product price interface
export interface ProductPrice {
  id: string;
  product_id: string;
  price: number;
  currency: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

// Product interface
export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  image_url?: string;
  inventories: ProductInventory[];
  prices: ProductPrice[];
  images?: ProductImage[];
  created_at: string;
  updated_at: string;
}

// Interface for multiple inventory items
export interface MultipleInventoryState {
  items: ProductInventory[];
  hasChanges: boolean;
}

// Interface for multiple price items
export interface MultiplePriceState {
  items: ProductPrice[];
  hasChanges: boolean;
}

// Tab panel props interface
export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
} 