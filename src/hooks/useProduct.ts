import { useCallback } from 'react';
import { 
  useGetProductsQuery, 
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useCreateInventoryMutation,
  useCreateMultipleInventoriesMutation,
  useDeleteInventoryMutation,
  useCreatePriceMutation,
  useDeletePriceMutation,
  useGetProductImagesQuery,
  useUploadProductImageMutation,
  useUploadMultipleProductImagesMutation,
  useSetPrimaryImageMutation,
  useDeleteProductImageMutation,
  useUpdateInventoryMutation,
  useUpdatePriceMutation
} from '../store/features/product/api';
import { 
  GetProductsParams, 
  UpdateProductRequest,
  CreateInventoryRequest,
  CreatePriceRequest
} from '../store/features/product/types';

// Define a type for price with optional start_date
export type PriceWithOptionalStartDate = {
  id?: string;
  price: number;
  currency: string;
  start_date?: string;
  end_date?: string | null;
  created_at?: string;
};

// Define types for update requests based on the Go structs
export type UpdateInventoryRequest = {
  size?: string;
  color?: string;
  quantity?: number;
  location?: string;
};

export type UpdatePriceRequest = {
  price?: number;
  currency?: string;
  end_date?: string | null;
};

/**
 * Custom hook for product operations
 */
export const useProduct = () => {
  // Get current price for a product
  const getCurrentPrice = useCallback((prices: PriceWithOptionalStartDate[] | undefined | null) => {
    console.log('getCurrentPrice called with prices:', prices);
    
    if (!prices || prices.length === 0) {
      console.log('No prices found, returning default price');
      return { price: 0, currency: 'USD' };
    }

    // Sort by start_date or created_at descending to get the most recent price
    const sortedPrices = [...prices].sort((a, b) => {
      const dateA = a.start_date || a.created_at || '';
      const dateB = b.start_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
    
    console.log('Sorted prices:', sortedPrices);

    // Find the first price that is currently active (no end_date or end_date is in the future)
    const now = new Date();
    console.log('Current date for comparison:', now);
    
    const activePrice = sortedPrices.find(price => {
      const isActive = !price.end_date || new Date(price.end_date) > now;
      console.log(`Price ${price.id}: ${price.price} ${price.currency}, end_date: ${price.end_date}, isActive: ${isActive}`);
      return isActive;
    });

    const selectedPrice = activePrice || sortedPrices[0];
    console.log('Selected price:', selectedPrice);
    
    return selectedPrice;
  }, []);

  // Get total inventory for a product
  const getTotalInventory = useCallback((inventories: { quantity: number }[] | undefined | null) => {
    if (!inventories || !Array.isArray(inventories)) {
      return 0;
    }
    return inventories.reduce((total, inv) => total + inv.quantity, 0);
  }, []);

  // Format date for display
  const formatDate = useCallback((dateString: string | undefined | null) => {
    if (!dateString) {
      return '';
    }
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }, []);

  // Get products with pagination and filters
  const useProducts = (params: GetProductsParams = {}) => {
    const { 
      data, 
      isLoading, 
      isError, 
      error, 
      refetch,
      isFetching
    } = useGetProductsQuery(params, {
      // Refetch when component mounts or query parameters change
      refetchOnMountOrArgChange: true,
      // Don't refetch on window focus to avoid unnecessary API calls
      refetchOnFocus: false,
      // Polling is not needed for products list
      pollingInterval: 0,
    });

    return {
      products: data?.products || [],
      total: data?.total || 0,
      page: data?.page || 1,
      pageSize: data?.page_size || 10,
      totalPages: data?.total_pages || 0,
      isLoading,
      isFetching,
      isError,
      error,
      refetch,
      isEmpty: !isLoading && !isError && (!data?.products || data.products.length === 0)
    };
  };

  // Get a single product by ID
  const useProductById = (id: string, skip = false) => {
    const { 
      data, 
      isLoading, 
      isError, 
      error, 
      refetch,
      isFetching
    } = useGetProductByIdQuery(id, { 
      skip,
      // Refetch when component mounts or ID changes
      refetchOnMountOrArgChange: true,
      // Don't refetch on window focus to avoid unnecessary API calls
      refetchOnFocus: false,
    });

    return {
      product: data,
      isLoading,
      isFetching,
      isError,
      error,
      refetch
    };
  };

  // Create a new product
  const useCreateProduct = () => {
    const [createProductMutation, { isLoading, isError, error, reset }] = useCreateProductMutation();
    const [uploadMultipleProductImagesMutation] = useUploadMultipleProductImagesMutation();

    const createProduct = async (product: FormData) => {
      console.log('Creating product with FormData:', product);
      
      // Check if we're using the multiple images endpoint
      const isMultipleImages = Array.from(product.keys()).includes('files');
      
      // Debug: Log all form data entries
      console.log('FormData entries in useCreateProduct:');
      for (const pair of product.entries()) {
        console.log(pair[0], typeof pair[1], pair[1]);
        
        // Special handling for inventories and prices to ensure they're in the correct format
        if (pair[0] === 'inventories' || pair[0] === 'prices') {
          console.log(`${pair[0]} value:`, pair[1]);
          try {
            const parsedValue = JSON.parse(pair[1] as string);
            console.log(`${pair[0]} parsed:`, parsedValue);
            console.log(`${pair[0]} is array:`, Array.isArray(parsedValue));
            console.log(`${pair[0]} length:`, parsedValue.length);
            if (parsedValue.length > 0) {
              console.log(`${pair[0]} first item:`, parsedValue[0]);
            }
          } catch (e) {
            console.error(`Error parsing ${pair[0]}:`, e);
          }
        }
      }
      
      try {
        // Handle product creation with special case for multiple images
        if (isMultipleImages) {
          console.log('Handling multiple images upload flow');
          
          // First, create a copy without the 'files' and 'primary_index' fields
          const productFormData = new FormData();
          
          // Copy all fields except files and primary_index
          for (const [key, value] of product.entries()) {
            if (key !== 'files' && key !== 'primary_index') {
              productFormData.append(key, value);
            }
          }
          
          // Create the product first
          const productResult = await createProductMutation(productFormData).unwrap();
          console.log('Product created successfully:', productResult);
          
          // Extract the new product ID
          const productId = productResult.data.id;
          
          // Now upload multiple images if any files exist
          const files = product.getAll('files');
          if (files.length > 0) {
            // Get the primary index if it exists
            const primaryIndexValue = product.get('primary_index');
            const primaryIndex = primaryIndexValue ? parseInt(primaryIndexValue as string, 10) : -1;
            
            // Create a FormData for the images
            const uploadParams = {
              productId,
              images: files as File[],
              primaryIndex: primaryIndex
            };
            
            console.log('Uploading multiple images with params:', uploadParams);
            
            try {
              const imagesResult = await uploadMultipleProductImagesMutation(uploadParams).unwrap();
              console.log('Multiple images uploaded successfully:', imagesResult);
            } catch (imagesError) {
              console.error('Error uploading multiple images:', imagesError);
              // Continue anyway as the product was created
            }
          }
          
          return { success: true, data: productResult };
        } else {
          // Standard product creation
          const result = await createProductMutation(product).unwrap();
          return { success: true, data: result };
        }
      } catch (err) {
        console.error('Failed to create product:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to create product' 
        };
      }
    };

    return {
      createProduct,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Update a product
  const useUpdateProduct = () => {
    const [updateProductMutation, { isLoading, isError, error, reset }] = useUpdateProductMutation();

    const updateProduct = async (id: string, product: UpdateProductRequest) => {
      try {
        console.log('Calling updateProductMutation with:', { id, product });
        
        // Make sure we're sending a valid request
        const validatedProduct: UpdateProductRequest = {};
        
        // Copy only the fields that exist in the original product, converting empty strings to undefined
        if ('name' in product) validatedProduct.name = product.name === '' ? undefined : product.name;
        if ('description' in product) validatedProduct.description = product.description === '' ? undefined : product.description;
        if ('sku' in product) validatedProduct.sku = product.sku === '' ? undefined : product.sku;
        if ('category' in product) validatedProduct.category = product.category === '' ? undefined : product.category;
        
        console.log('Validated product data:', validatedProduct);
        
        // Try a direct fetch call to debug if needed
        try {
          // This is just for debugging - we'll still use the RTK mutation
          const apiUrl = `/api/products/${id}`;
          console.log(`Debug: Making direct API call to ${apiUrl}`, validatedProduct);
          
          const directResponse = await fetch(apiUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(validatedProduct),
          });
          
          console.log('Debug: Direct API response status:', directResponse.status);
          if (!directResponse.ok) {
            const errorText = await directResponse.text();
            console.error('Debug: Direct API error:', errorText);
          }
        } catch (directErr) {
          console.error('Debug: Direct API call failed:', directErr);
        }
        
        // Use the RTK mutation as normal
        const result = await updateProductMutation({ 
          id, 
          product: validatedProduct 
        }).unwrap();
        
        console.log('updateProductMutation result:', result);
        
        // Force a refetch by returning a special flag
        return { 
          success: true, 
          data: result,
          forceRefetch: true 
        };
      } catch (err) {
        console.error('Failed to update product:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to update product';
        console.error('Error message:', errorMessage);
        return { 
          success: false, 
          error: errorMessage
        };
      }
    };

    return {
      updateProduct,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Delete a product
  const useDeleteProduct = () => {
    const [deleteProductMutation, { isLoading, isError, error, reset }] = useDeleteProductMutation();

    const deleteProduct = async (id: string) => {
      try {
        const result = await deleteProductMutation(id).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to delete product:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to delete product' 
        };
      }
    };

    return {
      deleteProduct,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Create a product inventory
  const useCreateInventory = () => {
    const [createInventoryMutation, { isLoading, isError, error, reset }] = useCreateInventoryMutation();

    const createInventory = async (productId: string, inventory: CreateInventoryRequest) => {
      try {
        const result = await createInventoryMutation({ productId, inventory }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to create inventory:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to create inventory' 
        };
      }
    };

    return {
      createInventory,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Create multiple product inventories
  const useCreateMultipleInventories = () => {
    const [createMultipleInventoriesMutation, { isLoading, isError, error, reset }] = useCreateMultipleInventoriesMutation();

    const createMultipleInventories = async (productId: string, inventories: CreateInventoryRequest[]) => {
      try {
        const result = await createMultipleInventoriesMutation({ productId, inventories }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to create multiple inventories:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to create multiple inventories' 
        };
      }
    };

    return {
      createMultipleInventories,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Update a product inventory
  const useUpdateInventory = () => {
    const [updateInventoryMutation, { isLoading, isError, error, reset }] = useUpdateInventoryMutation();

    const updateInventory = async (inventoryId: string, inventory: UpdateInventoryRequest) => {
      try {
        console.log('Calling updateInventoryMutation with:', { inventoryId, inventory });
        const result = await updateInventoryMutation({ inventoryId, inventory }).unwrap();
        console.log('updateInventoryMutation result:', result);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to update inventory:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to update inventory';
        console.error('Error message:', errorMessage);
        return { 
          success: false, 
          error: errorMessage
        };
      }
    };

    return {
      updateInventory,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Delete a product inventory
  const useDeleteInventory = () => {
    const [deleteInventoryMutation, { isLoading, isError, error, reset }] = useDeleteInventoryMutation();

    const deleteInventory = async (inventoryId: string) => {
      try {
        const result = await deleteInventoryMutation(inventoryId).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to delete inventory:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to delete inventory' 
        };
      }
    };

    return {
      deleteInventory,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Create a product price
  const useCreatePrice = () => {
    const [createPriceMutation, { isLoading, isError, error, reset }] = useCreatePriceMutation();

    const createPrice = async (productId: string, price: CreatePriceRequest) => {
      try {
        const result = await createPriceMutation({ productId, price }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to create price:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to create price' 
        };
      }
    };

    return {
      createPrice,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Update a product price
  const useUpdatePrice = () => {
    const [updatePriceMutation, { isLoading, isError, error, reset }] = useUpdatePriceMutation();

    const updatePrice = async (priceId: string, price: UpdatePriceRequest) => {
      try {
        // Convert the price object to match the expected type
        const pricePayload = {
          ...price,
          end_date: price.end_date === null ? null : price.end_date
        };
        
        console.log('Calling updatePriceMutation with:', { priceId, price: pricePayload });
        const result = await updatePriceMutation({ 
          priceId, 
          price: pricePayload as Partial<CreatePriceRequest> 
        }).unwrap();
        
        console.log('updatePriceMutation result:', result);
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to update price:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to update price';
        console.error('Error message:', errorMessage);
        return { 
          success: false, 
          error: errorMessage
        };
      }
    };

    return {
      updatePrice,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Delete a product price
  const useDeletePrice = () => {
    const [deletePriceMutation, { isLoading, isError, error, reset }] = useDeletePriceMutation();

    const deletePrice = async (priceId: string) => {
      try {
        const result = await deletePriceMutation(priceId).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to delete price:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to delete price' 
        };
      }
    };

    return {
      deletePrice,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Get product images
  const useProductImages = (productId: string, skip = false) => {
    const { 
      data, 
      isLoading, 
      isError, 
      error, 
      refetch,
      isFetching
    } = useGetProductImagesQuery(productId, { 
      skip,
      // Refetch when component mounts or productId changes
      refetchOnMountOrArgChange: true,
      // Don't refetch on window focus to avoid unnecessary API calls
      refetchOnFocus: false,
    });

    return {
      images: data || [],
      isLoading,
      isFetching,
      isError,
      error,
      refetch
    };
  };

  // Upload a product image
  const useUploadProductImage = () => {
    const [uploadProductImageMutation, { isLoading, isError, error, reset }] = useUploadProductImageMutation();

    const uploadProductImage = async (productId: string, image: File) => {
      try {
        const result = await uploadProductImageMutation({ productId, image }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to upload product image:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to upload product image' 
        };
      }
    };

    return {
      uploadProductImage,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Upload multiple product images
  const useUploadMultipleProductImages = () => {
    const [uploadMultipleProductImagesMutation, { isLoading, isError, error, reset }] = useUploadMultipleProductImagesMutation();

    const uploadMultipleProductImages = async (productId: string, images: File[], primaryIndex?: number) => {
      try {
        const result = await uploadMultipleProductImagesMutation({ 
          productId, 
          images, 
          primaryIndex 
        }).unwrap();
        
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to upload multiple product images:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to upload multiple product images' 
        };
      }
    };

    return {
      uploadMultipleProductImages,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Set a product image as primary
  const useSetPrimaryImage = () => {
    const [setPrimaryImageMutation, { isLoading, isError, error, reset }] = useSetPrimaryImageMutation();

    const setPrimaryImage = async (productId: string, imageId: string) => {
      try {
        const result = await setPrimaryImageMutation({ productId, imageId }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to set primary image:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to set primary image' 
        };
      }
    };

    return {
      setPrimaryImage,
      isLoading,
      isError,
      error,
      reset
    };
  };

  // Delete a product image
  const useDeleteProductImage = () => {
    const [deleteProductImageMutation, { isLoading, isError, error, reset }] = useDeleteProductImageMutation();

    const deleteProductImage = async (productId: string, imageId: string) => {
      try {
        const result = await deleteProductImageMutation({ productId, imageId }).unwrap();
        return { success: true, data: result };
      } catch (err) {
        console.error('Failed to delete image:', err);
        return { 
          success: false, 
          error: err instanceof Error ? err.message : 'Failed to delete image' 
        };
      }
    };

    return {
      deleteProductImage,
      isLoading,
      isError,
      error,
      reset
    };
  };

  return {
    // Utility functions
    getCurrentPrice,
    getTotalInventory,
    formatDate,
    
    // Query hooks
    useProducts,
    useProductById,
    useProductImages,
    
    // Mutation hooks
    useCreateProduct,
    useUpdateProduct,
    useDeleteProduct,
    useCreateInventory,
    useCreateMultipleInventories,
    useUpdateInventory,
    useDeleteInventory,
    useCreatePrice,
    useUpdatePrice,
    useDeletePrice,
    useUploadProductImage,
    useUploadMultipleProductImages,
    useSetPrimaryImage,
    useDeleteProductImage,
  };
};

export default useProduct; 