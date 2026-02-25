// Export types
export * from './types';

// Export slice
export { default as orderReducer } from './slice';
export {
  setLoading,
  setError,
  setSelectedOrder,
  clearSelectedOrder,
} from './slice';

// Export API
export { orderApi } from './api';
export {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useUpdateOrderDetailsMutation,
  useUpdateShipmentMutation,
  useDeleteOrderMutation,
  useUpdateOrderItemMutation,
  useDeleteOrderItemMutation,
} from './api'; 