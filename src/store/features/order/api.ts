import { baseApi } from '../../baseApi';
import { 
  Order, 
  GetOrdersParams, 
  GetOrdersResponse, 
  CreateOrderRequest, 
  OrderItem,
  UpdateOrderItemRequest,
  UpdateOrderStatusRequest,
  UpdateShipmentRequest,
  UpdateOrderDetailsRequest,
  GetOrderByTrackingResponse,
  AddOrderItemRequest,
} from './types';

// Create the order API slice
export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all orders with pagination and filters
    getOrders: builder.query<GetOrdersResponse, GetOrdersParams>({
      query: (params) => ({
        url: '/orders',
        params
      }),
      providesTags: (result) => {
        if (result?.data) {
          return [
            ...result.data.map(({ id }) => ({ type: 'Order' as const, id })),
            { type: 'Order' as const, id: 'LIST' }
          ];
        }
        return [{ type: 'Order' as const, id: 'LIST' }];
      }
    }),
    
    // Get order by tracking number
    getOrderByTrackingNumber: builder.query<Order, string>({
      query: (trackingNumber) => ({
        url: `/orders/tracking/${trackingNumber}`,
        method: 'GET'
      }),
      transformResponse: (response: GetOrderByTrackingResponse) => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to fetch order by tracking number');
        }
        return response.data;
      },
      providesTags: () => [{ type: 'Order', id: 'TRACKING' }]
    }),
    
    // Create a new order
    createOrder: builder.mutation<{success: boolean; message: string; data: Order}, CreateOrderRequest>({
      query: (order) => ({
        url: '/orders',
        method: 'POST',
        body: order
      }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }]
    }),
    
    // Get an order by ID
    getOrderById: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,
      transformResponse: (response: { success: boolean; message: string; data: Order }) => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to fetch order details');
        }
        return response.data;
      },
      providesTags: (_result, _error, id) => [
        { type: 'Order', id },
        { type: 'OrderDetails', id }
      ],
      keepUnusedDataFor: 120,
    }),
    
    // Update order status
    updateOrderStatus: builder.mutation<Order, { id: string; status: UpdateOrderStatusRequest }>({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: 'PUT',
        body: status
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Order', id },
        { type: 'OrderDetails', id }
      ],
    }),
    
    // Update order details
    updateOrderDetails: builder.mutation<Order, { id: string; details: UpdateOrderDetailsRequest }>({
      query: ({ id, details }) => ({
        url: `/orders/${id}/details`,
        method: 'PUT',
        body: details
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Order', id },
        { type: 'OrderDetails', id }
      ],
    }),
    
    // Update shipment
    updateShipment: builder.mutation<Order, { id: string; shipment: UpdateShipmentRequest }>({
      query: ({ id, shipment }) => ({
        url: `/orders/${id}/shipment`,
        method: 'PUT',
        body: shipment
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Order', id },
        { type: 'OrderDetails', id },
        { type: 'OrderShipment', id }
      ],
    }),
    
    // Update order item
    updateOrderItem: builder.mutation<OrderItem, { itemId: string; item: UpdateOrderItemRequest }>({
      query: ({ itemId, item }) => ({
        url: `/orders/items/${itemId}`,
        method: 'PUT',
        body: item
      }),
      invalidatesTags: (_result, _error, { itemId }) => {
        if (_result) {
          return [
            { type: 'OrderItem', id: itemId },
            { type: 'Order', id: _result.order_id },
            { type: 'OrderDetails', id: _result.order_id }
          ];
        }
        return [{ type: 'OrderItem', id: itemId }];
      }
    }),
    
    // Delete order item
    deleteOrderItem: builder.mutation<{ success: boolean; message: string }, string>({
      query: (itemId) => ({
        url: `/orders/items/${itemId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (_result, _error, itemId) => [
        { type: 'OrderItem', id: itemId },
        { type: 'Order', id: 'LIST' }
      ]
    }),
    
    // Add item to an order
    addOrderItem: builder.mutation<OrderItem, { orderId: string; item: AddOrderItemRequest }>({
      query: ({ orderId, item }) => ({
        url: `/orders/${orderId}/items`,
        method: 'POST',
        body: item
      }),
      invalidatesTags: (_result) => {
        if (_result) {
          return [
            { type: 'OrderItem', id: _result.id },
            { type: 'Order', id: _result.order_id },
            { type: 'OrderDetails', id: _result.order_id }
          ];
        }
        return [{ type: 'Order', id: 'LIST' }];
      }
    }),
    
    // Delete order
    deleteOrder: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/orders/${id}`,
        method: 'DELETE'
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Order', id: 'LIST' },
        { type: 'Order', id }
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetOrdersQuery,
  useCreateOrderMutation,
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useUpdateOrderDetailsMutation,
  useUpdateShipmentMutation,
  useDeleteOrderMutation,
  useUpdateOrderItemMutation,
  useDeleteOrderItemMutation,
  useGetOrderByTrackingNumberQuery,
  useLazyGetOrderByTrackingNumberQuery,
  useAddOrderItemMutation,
} = orderApi; 