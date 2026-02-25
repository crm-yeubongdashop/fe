import { baseApi } from '../../baseApi';
import {
  CreateInventoryRequest,
  CreatePriceRequest,
  CreateProductRequest,
  CreateProductResponse,
  GetProductsParams,
  GetProductsResponse,
  Product,
  ProductImage,
  ProductInventory,
  ProductPrice,
  UpdateProductRequest,
  UploadImageResponse,
  UploadMultipleImagesResponse,
} from './types';

// Define a standard response type for API responses
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Define error response type
interface ErrorResponse {
  message?: string;
}

// Create the product API slice
export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all products with pagination and filters
    getProducts: builder.query<GetProductsResponse, GetProductsParams>({
      query: (params) => ({
        url: '/products',
        method: 'GET',
        params,
      }),
      transformResponse: (response: ApiResponse<GetProductsResponse>) => {
        // Handle the nested data structure
        return response.data || { products: [], total: 0, page: 1, page_size: 10, total_pages: 0 };
      },
      // Handle errors
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to fetch products',
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.products.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
    
    // Get a single product by ID
    getProductById: builder.query<Product, string>({
      query: (id) => `/products/${id}`,
      transformResponse: (response: ApiResponse<Product>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to fetch product details',
        };
      },
      providesTags: (_result, _error, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Create a new product
    createProduct: builder.mutation<CreateProductResponse, FormData | CreateProductRequest>({
      query: (product) => {
        // If product is already FormData, use it directly
        if (product instanceof FormData) {
          console.log('Product is FormData, sending directly');
          
          // Debug: Log all form data entries
          console.log('FormData entries in createProduct mutation:');
          for (const pair of product.entries()) {
            console.log(pair[0], typeof pair[1], pair[1]);
            
            // Special handling for inventories and prices to ensure they're in the correct format
            if (pair[0] === 'inventories' || pair[0] === 'prices') {
              console.log(`${pair[0]} value:`, pair[1]);
              console.log(`${pair[0]} parsed:`, JSON.parse(pair[1] as string));
            }
          }
          
          // Use the original FormData directly without any modifications
          return {
            url: '/products',
            method: 'POST',
            body: product,
            formData: true,
            headers: {
              'Accept': 'application/json',
              // Don't set Content-Type header, let the browser set it with the boundary
            },
          };
        }
        
        // Otherwise, create FormData from CreateProductRequest
        const formData = new FormData();
        
        // Add basic product information
        formData.append('name', product.name);
        formData.append('description', product.description || '');
        formData.append('sku', product.sku);
        formData.append('category', product.category);
        
        // Add inventories if provided
        if (product.inventories && product.inventories.length > 0) {
          formData.append('inventories', JSON.stringify(product.inventories));
        }
        
        // Add prices if provided
        if (product.prices && product.prices.length > 0) {
          formData.append('prices', JSON.stringify(product.prices));
        }
        
        // Add images if provided
        if (product.images && product.images.length > 0) {
          product.images.forEach((image) => {
            formData.append('images', image);
          });
        }
        
        return {
          url: '/products',
          method: 'POST',
          body: formData,
          formData: true,
          headers: {
            'Accept': 'application/json',
          },
        };
      },
      transformResponse: (response: ApiResponse<CreateProductResponse>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to create product',
        };
      },
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
    
    // Update a product
    updateProduct: builder.mutation<Product, { id: string; product: UpdateProductRequest }>({
      query: ({ id, product }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: product,
      }),
      transformResponse: (response: ApiResponse<Product>) => {
        console.log('Update product API response:', response);
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        console.error('Update product API error:', response);
        return {
          status: response.status,
          message: response.data?.message || 'Failed to update product',
        };
      },
      // Make sure to invalidate both the specific product and the list
      invalidatesTags: [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Delete a product
    deleteProduct: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to delete product',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' }
      ],
    }),
    
    // Create a product inventory
    createInventory: builder.mutation<ProductInventory, { productId: string; inventory: CreateInventoryRequest }>({
      query: ({ productId, inventory }) => ({
        url: `/products/${productId}/inventories`,
        method: 'POST',
        body: inventory,
      }),
      transformResponse: (response: ApiResponse<ProductInventory>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to create inventory',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' }
      ],
    }),
    
    // Create multiple product inventories
    createMultipleInventories: builder.mutation<
      { success: boolean; message: string },
      { productId: string; inventories: CreateInventoryRequest[] }
    >({
      query: ({ productId, inventories }) => ({
        url: `/products/${productId}/inventories/batch`,
        method: 'POST',
        body: { inventories },
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to create multiple inventories',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' }
      ],
    }),
    
    // Update a product inventory
    updateInventory: builder.mutation<
      ProductInventory,
      { inventoryId: string; inventory: Partial<CreateInventoryRequest> }
    >({
      query: ({ inventoryId, inventory }) => ({
        url: `/products/inventories/${inventoryId}`,
        method: 'PUT',
        body: inventory,
      }),
      transformResponse: (response: ApiResponse<ProductInventory>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to update inventory',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Delete a product inventory
    deleteInventory: builder.mutation<{ success: boolean; message: string }, string>({
      query: (inventoryId) => ({
        url: `/products/inventories/${inventoryId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to delete inventory',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Create a product price
    createPrice: builder.mutation<ProductPrice, { productId: string; price: CreatePriceRequest }>({
      query: ({ productId, price }) => ({
        url: `/products/${productId}/prices`,
        method: 'POST',
        body: price,
      }),
      transformResponse: (response: ApiResponse<ProductPrice>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to create price',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' }
      ],
    }),
    
    // Update a product price
    updatePrice: builder.mutation<
      ProductPrice,
      { priceId: string; price: Partial<CreatePriceRequest> }
    >({
      query: ({ priceId, price }) => ({
        url: `/products/prices/${priceId}`,
        method: 'PUT',
        body: price,
      }),
      transformResponse: (response: ApiResponse<ProductPrice>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to update price',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Delete a product price
    deletePrice: builder.mutation<{ success: boolean; message: string }, string>({
      query: (priceId) => ({
        url: `/products/prices/${priceId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to delete price',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Get product images
    getProductImages: builder.query<ProductImage[], string>({
      query: (productId) => `/products/${productId}/images`,
      transformResponse: (response: ApiResponse<ProductImage[]>) => {
        return response.data || [];
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to fetch product images',
        };
      },
      providesTags: (_result, _error, productId) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: `${productId}-IMAGES` }
      ],
    }),
    
    // Upload a product image
    uploadProductImage: builder.mutation<UploadImageResponse, { productId: string; image: File }>({
      query: ({ productId, image }) => {
        const formData = new FormData();
        formData.append('image', image);
        
        return {
          url: `/products/${productId}/images`,
          method: 'POST',
          body: formData,
          formData: true,
        };
      },
      transformResponse: (response: ApiResponse<UploadImageResponse>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to upload product image',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Upload multiple product images
    uploadMultipleProductImages: builder.mutation<
      UploadMultipleImagesResponse, 
      { productId: string; images: File[]; primaryIndex?: number }
    >({
      query: ({ productId, images, primaryIndex }) => {
        const formData = new FormData();
        
        // Append each image file with the same field name 'files'
        images.forEach(image => {
          formData.append('files', image);
        });
        
        // Add primary_index if specified
        if (primaryIndex !== undefined && primaryIndex >= 0) {
          formData.append('primary_index', primaryIndex.toString());
        }
        
        return {
          url: `/products/${productId}/images/multiple`,
          method: 'POST',
          body: formData,
          formData: true,
        };
      },
      transformResponse: (response: ApiResponse<UploadMultipleImagesResponse>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to upload multiple product images',
        };
      },
      invalidatesTags: [
        { type: 'Product', id: 'DETAIL' }
      ],
    }),
    
    // Set a product image as primary
    setPrimaryImage: builder.mutation<ProductImage, { productId: string; imageId: string }>({
      query: ({ productId, imageId }) => ({
        url: `/products/${productId}/images/${imageId}/primary`,
        method: 'PUT',
      }),
      transformResponse: (response: ApiResponse<ProductImage>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to set primary image',
        };
      },
      invalidatesTags: (_result, _error, { productId }) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: `${productId}-IMAGES` },
        { type: 'Product', id: 'LIST' }
      ],
    }),
    
    // Reorder product images
    reorderImages: builder.mutation<{ success: boolean; message: string }, { productId: string; imageIds: string[] }>({
      query: ({ productId, imageIds }) => ({
        url: `/products/${productId}/images/reorder`,
        method: 'PUT',
        body: { imageIds },
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to reorder images',
        };
      },
      invalidatesTags: (_result, _error, { productId }) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: `${productId}-IMAGES` }
      ],
    }),
    
    // Delete a product image
    deleteProductImage: builder.mutation<{ success: boolean; message: string }, { productId: string; imageId: string }>({
      query: ({ productId, imageId }) => ({
        url: `/products/${productId}/images/${imageId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ success: boolean; message: string }>) => {
        return response.data;
      },
      transformErrorResponse: (response: { status: number; data?: ApiResponse<ErrorResponse> }) => {
        return {
          status: response.status,
          message: response.data?.message || 'Failed to delete image',
        };
      },
      invalidatesTags: (_result, _error, { productId }) => [
        { type: 'Product', id: productId },
        { type: 'Product', id: `${productId}-IMAGES` },
        { type: 'Product', id: 'LIST' }
      ],
    }),
  }),
});

// Export the generated hooks
export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useCreateInventoryMutation,
  useCreateMultipleInventoriesMutation,
  useUpdateInventoryMutation,
  useDeleteInventoryMutation,
  useCreatePriceMutation,
  useUpdatePriceMutation,
  useDeletePriceMutation,
  useGetProductImagesQuery,
  useUploadProductImageMutation,
  useSetPrimaryImageMutation,
  useReorderImagesMutation,
  useDeleteProductImageMutation,
  useUploadMultipleProductImagesMutation,
} = productApi; 