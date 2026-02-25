import { useState, useCallback } from 'react';
import {
  useGetOrdersQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useUpdateOrderDetailsMutation,
  useUpdateShipmentMutation,
  useDeleteOrderMutation,
  useUpdateOrderItemMutation,
  useDeleteOrderItemMutation,
  useLazyGetOrderByTrackingNumberQuery,
  useAddOrderItemMutation,
} from '../store/features/order/api';
import {
  GetOrdersParams,
  CreateOrderRequest,
  UpdateOrderStatusRequest,
  UpdateOrderDetailsRequest,
  UpdateShipmentRequest,
  UpdateOrderItemRequest,
  AddOrderItemRequest,
  Order,
} from '../store/features/order/types';

// Define error types for better type checking
interface ApiError {
  data?: { 
    message?: string;
    error?: string;
  };
  error?: string;
  message?: string;
}

/**
 * Custom hook for managing orders
 * This hook centralizes all order-related API calls and state management
 */
export const useOrders = (params: GetOrdersParams = {}) => {
  // Local state for loading and error handling
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // RTK Query hooks
  const ordersQuery = useGetOrdersQuery(params);
  
  // Use the lazy query hook from RTK Query
  const [triggerTrackingQuery, trackingOrderResult] = useLazyGetOrderByTrackingNumberQuery();
  
  const [createOrder] = useCreateOrderMutation();
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [updateOrderDetails] = useUpdateOrderDetailsMutation();
  const [updateShipment] = useUpdateShipmentMutation();
  const [deleteOrder] = useDeleteOrderMutation();
  const [updateOrderItem] = useUpdateOrderItemMutation();
  const [deleteOrderItem] = useDeleteOrderItemMutation();
  const [addOrderItem] = useAddOrderItemMutation();

  /**
   * Helper function to handle errors
   */
  const handleError = useCallback((error: unknown) => {
    let message = 'An unexpected error occurred';
    
    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'object' && error !== null) {
      const apiError = error as ApiError;
      message = apiError.data?.message || apiError.error || apiError.message || message;
    }
    
    setErrorMessage(message);
    console.error('API Error:', error);
    throw error;
  }, []);

  /**
   * Create a new order
   */
  const handleCreateOrder = useCallback(async (orderData: CreateOrderRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await createOrder(orderData).unwrap();
      console.log('Order created successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [createOrder, handleError]);

  /**
   * Update order status
   */
  const handleUpdateOrderStatus = useCallback(async (id: string, status: UpdateOrderStatusRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateOrderStatus({ id, status }).unwrap();
      console.log('Order status updated successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [updateOrderStatus, handleError]);

  /**
   * Update order details
   */
  const handleUpdateOrderDetails = useCallback(async (id: string, details: UpdateOrderDetailsRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateOrderDetails({ id, details }).unwrap();
      console.log('Order details updated successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [updateOrderDetails, handleError]);

  /**
   * Update order shipment
   */
  const handleUpdateShipment = useCallback(async (id: string, shipment: UpdateShipmentRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateShipment({ id, shipment }).unwrap();
      console.log('Shipment updated successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [updateShipment, handleError]);

  /**
   * Delete an order
   */
  const handleDeleteOrder = useCallback(async (id: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await deleteOrder(id).unwrap();
      console.log('Order deleted successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [deleteOrder, handleError]);

  /**
   * Update an order item
   */
  const handleUpdateOrderItem = useCallback(async (itemId: string, item: UpdateOrderItemRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateOrderItem({ itemId, item }).unwrap();
      console.log('Order item updated successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [updateOrderItem, handleError]);

  /**
   * Delete an order item
   */
  const handleDeleteOrderItem = useCallback(async (itemId: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await deleteOrderItem(itemId).unwrap();
      console.log('Order item deleted successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [deleteOrderItem, handleError]);

  /**
   * Add an item to an order
   */
  const handleAddOrderItem = useCallback(async (orderId: string, item: AddOrderItemRequest) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await addOrderItem({ orderId, item }).unwrap();
      console.log('Order item added successfully');
      return response;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [addOrderItem, handleError]);

  /**
   * Calculate order totals
   */
  const calculateOrderTotals = useCallback((order: Order) => {
    if (!order || !order.items) {
      return {
        subtotal: 0,
        total: 0
      };
    }
    
    const subtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - (order.discount_amount || 0);
    
    return {
      subtotal,
      total,
    };
  }, []);

  /**
   * Clear any error messages
   */
  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  /**
   * Search for an order by tracking number
   */
  const searchOrderByTracking = useCallback(async (trackingNum: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Use the RTK Query hook to fetch the order
      const result = await triggerTrackingQuery(trackingNum).unwrap();
      return result;
    } catch (error) {
      return handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [triggerTrackingQuery, handleError]);

  return {
    // State
    isSubmitting,
    errorMessage,
    clearError,
    
    // Query results
    orders: ordersQuery.data?.data || [],
    isLoadingOrders: ordersQuery.isLoading,
    ordersError: ordersQuery.error,
    refetchOrders: ordersQuery.refetch,
    
    // Tracking query results
    trackedOrder: trackingOrderResult.data,
    isLoadingTrackedOrder: trackingOrderResult.isLoading,
    trackingError: trackingOrderResult.error,
    
    // Pagination data
    total: ordersQuery.data?.total || 0,
    currentPage: ordersQuery.data?.page || 1,
    pageSize: ordersQuery.data?.page_size || 10,
    totalPages: ordersQuery.data?.total_pages || 0,
    
    // Mutation handlers
    handleCreateOrder,
    handleUpdateOrderStatus,
    handleUpdateOrderDetails,
    handleUpdateShipment,
    handleDeleteOrder,
    handleUpdateOrderItem,
    handleDeleteOrderItem,
    handleAddOrderItem,
    searchOrderByTracking,
    
    // Utility functions
    calculateOrderTotals,
  };
}; 