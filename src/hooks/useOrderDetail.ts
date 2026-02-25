import { useState, useCallback } from 'react';
import { useGetOrderByIdQuery } from '../store/features/order/api';
import { useOrders } from './useOrders';
import { Order, UpdateOrderDetailsRequest } from '../store/features/order/types';
import { useAppSelector } from '../store/hooks';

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
 * Custom hook for managing a single order's details
 */
export const useOrderDetail = (orderId: string) => {
    // Local state for loading and error handling
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Get authentication state from Redux
    const { isAuthenticated, token } = useAppSelector(state => state.auth);

    // Validate orderId
    const isValidOrderId = orderId && orderId.trim() !== '' && orderId !== 'undefined';

    // Get the order query
    const {
        data: order,
        isLoading,
        error,
        refetch
    } = useGetOrderByIdQuery(orderId, {
        skip: !isValidOrderId || !isAuthenticated || !token,
    });

    // Get order mutation functions from useOrders
    const {
        handleUpdateOrderStatus,
        handleUpdateOrderDetails,
        handleUpdateShipment,
        handleUpdateOrderItem,
        handleDeleteOrderItem,
        handleDeleteOrder,
        handleAddOrderItem,
        calculateOrderTotals
    } = useOrders();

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
        setSuccessMessage(null);
        console.error('API Error:', error);
        throw error;
    }, []);

    /**
     * Helper function to set a success message and clear it after a timeout
     */
    const setTempSuccessMessage = useCallback((message: string) => {
        setSuccessMessage(message);
        setErrorMessage(null);
        
        // Clear success message after 3 seconds
        setTimeout(() => {
            setSuccessMessage(null);
        }, 3000);
    }, []);

    /**
     * Save order changes
     */
    const handleSaveOrder = useCallback(async (updatedOrder: Order) => {
        setIsSubmitting(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            // Check which parts of the order have been updated and make appropriate API calls
            let hasUpdates = false;

            // Update status if it has changed
            if (order && updatedOrder.status !== order.status) {
                await handleUpdateOrderStatus(orderId, {
                    status: updatedOrder.status
                });
                hasUpdates = true;
            }

            // Update order details if they have changed
            const detailsToUpdate: UpdateOrderDetailsRequest = {};

            const fieldsToCheck = [
                'customer_name', 'customer_email', 'customer_phone',
                'shipping_address', 'shipping_ward', 'shipping_district',
                'shipping_city', 'shipping_country', 'payment_method',
                'notes', 'discount_amount', 'discount_reason'
            ] as const;

            let hasDetailChanges = false;

            fieldsToCheck.forEach(field => {
                if (order && updatedOrder[field] !== order[field]) {
                    (detailsToUpdate as Record<string, string | number | undefined>)[field] = updatedOrder[field];
                    hasDetailChanges = true;
                }
            });

            if (hasDetailChanges) {
                await handleUpdateOrderDetails(orderId, detailsToUpdate);
                hasUpdates = true;
            }

            // Update shipment if it has changed
            if (order && updatedOrder.shipment && order.shipment &&
                (updatedOrder.shipment.tracking_number !== order.shipment.tracking_number ||
                    updatedOrder.shipment.carrier !== order.shipment.carrier)) {
                await handleUpdateShipment(orderId, {
                    tracking_number: updatedOrder.shipment.tracking_number,
                    carrier: updatedOrder.shipment.carrier
                });
                hasUpdates = true;
            }

            // Refetch the order to get the latest data
            await refetch();
            
            if (hasUpdates) {
                setTempSuccessMessage('Order updated successfully');
            } else {
                setTempSuccessMessage('No changes detected');
            }

            return true;
        } catch (error) {
            handleError(error);
            return false;
        } finally {
            setIsSubmitting(false);
        }
    }, [
        order, 
        orderId, 
        handleUpdateOrderStatus, 
        handleUpdateOrderDetails, 
        handleUpdateShipment, 
        refetch, 
        handleError,
        setTempSuccessMessage
    ]);

    // Update item wrapper
    const updateOrderItem = useCallback(async (itemId: string, quantity: number) => {
        try {
            const result = await handleUpdateOrderItem(itemId, { quantity });
            setTempSuccessMessage('Item quantity updated');
            await refetch(); // Refetch to update the order with the changed item
            return result;
        } catch (error) {
            handleError(error);
            throw error;
        }
    }, [handleUpdateOrderItem, refetch, handleError, setTempSuccessMessage]);

    // Delete item wrapper
    const deleteOrderItem = useCallback(async (itemId: string) => {
        try {
            const result = await handleDeleteOrderItem(itemId);
            setTempSuccessMessage('Item deleted successfully');
            await refetch(); // Refetch to update the order without the deleted item
            return result;
        } catch (error) {
            handleError(error);
            throw error;
        }
    }, [handleDeleteOrderItem, refetch, handleError, setTempSuccessMessage]);

    // Delete order wrapper
    const deleteOrder = useCallback(async () => {
        if (!isValidOrderId) {
            setErrorMessage('Invalid order ID');
            return Promise.reject(new Error('Invalid order ID'));
        }
        
        try {
            const result = await handleDeleteOrder(orderId);
            setTempSuccessMessage('Order deleted successfully');
            return result;
        } catch (error) {
            handleError(error);
            throw error;
        }
    }, [orderId, handleDeleteOrder, isValidOrderId, handleError, setTempSuccessMessage]);

    // Add order item wrapper
    const addOrderItem = useCallback(async (item: { inventory_id: string; quantity: number }) => {
        if (!isValidOrderId) {
            setErrorMessage('Invalid order ID');
            return Promise.reject(new Error('Invalid order ID'));
        }

        try {
            const result = await handleAddOrderItem(orderId, item);
            setTempSuccessMessage('Item added successfully');
            await refetch(); // Refetch to update the order with the new item
            return result;
        } catch (error) {
            handleError(error);
            throw error;
        }
    }, [handleAddOrderItem, orderId, isValidOrderId, refetch, handleError, setTempSuccessMessage]);

    /**
     * Clear any error messages
     */
    const clearError = useCallback(() => {
        setErrorMessage(null);
    }, []);

    /**
     * Clear any success messages
     */
    const clearSuccess = useCallback(() => {
        setSuccessMessage(null);
    }, []);

    return {
        // State
        order,
        isLoading: isLoading || !isAuthenticated,
        error: !isValidOrderId ? new Error('Invalid order ID') :
            !isAuthenticated ? new Error('Authentication required') :
                error,
        isSubmitting,
        errorMessage,
        successMessage,

        // Functions
        refetch,
        clearError,
        clearSuccess,
        handleSaveOrder,
        updateOrderItem,
        deleteOrderItem,
        deleteOrder,
        addOrderItem,
        calculateOrderTotals
    };
}; 