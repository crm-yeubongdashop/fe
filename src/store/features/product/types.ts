// Product state types
export interface ProductInventory {
  id: string;
  size: string;
  color: string;
  quantity: number;
  location: string;
}

export interface ProductPrice {
  id: string;
  price: number;
  currency: string;
  end_date?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  filename: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  image_url: string;
  inventories: ProductInventory[];
  prices: ProductPrice[];
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

export interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  error: string | null;
}

// Product API request types
export interface GetProductsParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  sku: string;
  category: string;
  inventories?: {
    size: string;
    color: string;
    quantity: number;
    location: string;
  }[];
  prices?: {
    price: number;
    currency: string;
    end_date?: string;
  }[];
  images?: File[];
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  sku?: string;
  category?: string;
}

export interface CreateInventoryRequest {
  size: string;
  color: string;
  quantity: number;
  location: string;
}

export interface CreatePriceRequest {
  price: number;
  currency: string;
  end_date?: string;
}

export interface ReorderImagesRequest {
  imageIds: string[];
}

// Product API response types
export interface GetProductsResponse {
  success: boolean;
  message: string;
  products: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CreateProductResponse {
  success: boolean;
  message: string;
  data: Product;
}

export interface UploadImageResponse {
  success: boolean;
  message: string;
  data: ProductImage;
}

export interface UploadMultipleImagesResponse {
  success: boolean;
  message: string;
  data: {
    images: ProductImage[];
    primary_image?: ProductImage;
  };
} 