import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from './types';

// Define interfaces for the product form state
interface ProductImage {
  file: File;
  preview: string;
  is_primary: boolean;
}

interface InventoryRequest {
  size: string;
  color: string;
  quantity: number;
  location: string;
}

interface PriceRequest {
  price: number;
  currency: string;
  end_date?: string | null;
}

export interface ProductFormState {
  name: string;
  description: string;
  sku: string;
  category: string;
  images: ProductImage[];
  inventories: InventoryRequest[];
  prices: PriceRequest[];
}

// Define the initial state
interface ProductState {
  selectedProduct: Product | null;
  productForm: ProductFormState;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  selectedProduct: null,
  productForm: {
    name: '',
    description: '',
    sku: '',
    category: 'football shoes',
    images: [],
    inventories: [],
    prices: []
  },
  isLoading: false,
  error: null,
};

// Create the product slice
const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    
    // Product form actions
    resetProductForm: (state) => {
      state.productForm = initialState.productForm;
    },
    
    // Type-safe field updates
    updateProductName: (state, action: PayloadAction<string>) => {
      state.productForm.name = action.payload;
    },
    
    updateProductDescription: (state, action: PayloadAction<string>) => {
      state.productForm.description = action.payload;
    },
    
    updateProductSku: (state, action: PayloadAction<string>) => {
      state.productForm.sku = action.payload;
    },
    
    updateProductCategory: (state, action: PayloadAction<string>) => {
      state.productForm.category = action.payload;
    },
    
    // Image actions
    addProductImages: (state, action: PayloadAction<ProductImage[]>) => {
      state.productForm.images = [...state.productForm.images, ...action.payload];
    },
    
    setProductImageAsPrimary: (state, action: PayloadAction<number>) => {
      state.productForm.images = state.productForm.images.map((img, index) => ({
        ...img,
        is_primary: index === action.payload
      }));
    },
    
    removeProductImage: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      const wasPrimary = state.productForm.images[index].is_primary;
      state.productForm.images.splice(index, 1);
      
      // If we removed the primary image, set the first one as primary
      if (wasPrimary && state.productForm.images.length > 0) {
        state.productForm.images[0].is_primary = true;
      }
    },
    
    // Inventory actions
    addInventory: (state, action: PayloadAction<InventoryRequest>) => {
      state.productForm.inventories.push(action.payload);
    },
    
    addMultipleInventories: (state, action: PayloadAction<InventoryRequest[]>) => {
      state.productForm.inventories = [...state.productForm.inventories, ...action.payload];
    },
    
    removeInventory: (state, action: PayloadAction<number>) => {
      state.productForm.inventories.splice(action.payload, 1);
    },
    
    // Add updateInventory action
    updateInventory: (state, action: PayloadAction<{ index: number; inventory: InventoryRequest }>) => {
      const { index, inventory } = action.payload;
      if (index >= 0 && index < state.productForm.inventories.length) {
        state.productForm.inventories[index] = inventory;
      }
    },
    
    // Price actions
    addPrice: (state, action: PayloadAction<PriceRequest>) => {
      state.productForm.prices.push(action.payload);
    },
    
    addMultiplePrices: (state, action: PayloadAction<PriceRequest[]>) => {
      state.productForm.prices = [...state.productForm.prices, ...action.payload];
    },
    
    removePrice: (state, action: PayloadAction<number>) => {
      state.productForm.prices.splice(action.payload, 1);
    },
  },
});

// Export actions
export const {
  setSelectedProduct,
  resetProductForm,
  updateProductName,
  updateProductDescription,
  updateProductSku,
  updateProductCategory,
  addProductImages,
  setProductImageAsPrimary,
  removeProductImage,
  addInventory,
  addMultipleInventories,
  removeInventory,
  updateInventory,
  addPrice,
  addMultiplePrices,
  removePrice,
} = productSlice.actions;

// Export reducer
export const productReducer = productSlice.reducer; 