// Export the API hooks
export * from './api';

// Export the types
export * from './types';

// Export the reducer and actions
export {
  productReducer,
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
} from './slice';

// Export types from slice
export type { ProductFormState } from './slice';

// Export API
export { productApi } from './api';
export {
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
  useUploadMultipleProductImagesMutation,
  useSetPrimaryImageMutation,
  useReorderImagesMutation,
  useDeleteProductImageMutation,
} from './api';

