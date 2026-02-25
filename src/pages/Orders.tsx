import { useState } from 'react';
import { 
  Container, 
  SelectChangeEvent
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/languageUtils';
import { 
  OrdersTable, 
  OrderHeader, 
  DeleteOrderDialog,
  NoOrdersFound,
  LoadingOrders,
  ErrorState,
  OrderDetail, 
  OrderStatus 
} from '../components/orders/order-list';
import { useOrders } from '../hooks/useOrders';
import format from 'date-fns/format';

const Orders = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for search and filter
  const [statusFilter, setStatusFilter] = useState('');
  const [phoneFilter, setPhoneFilter] = useState('');
  const [trackingFilter, setTrackingFilter] = useState('');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  
  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  
  // State for tracking number result
  const [isSearchingTracking, setIsSearchingTracking] = useState(false);
  
  // Use our custom hook for orders
  const { 
    orders, 
    isLoadingOrders, 
    ordersError, 
    handleDeleteOrder,
    handleUpdateOrderStatus,
    handleUpdateOrderDetails,
    handleUpdateShipment,
    handleUpdateOrderItem,
    handleDeleteOrderItem,
    refetchOrders,
    searchOrderByTracking,
    errorMessage,
    clearError,
    total
  } = useOrders({
    page: page + 1, // API uses 1-based indexing
    page_size: rowsPerPage,
    status: statusFilter || undefined,
    phone_number: phoneFilter || undefined,
    from_date: fromDate ? format(fromDate, 'yyyy-MM-dd') : undefined,
    to_date: toDate ? format(toDate, 'yyyy-MM-dd') : undefined
  });
  
  // Handle page change
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle phone filter change
  const handlePhoneFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhoneFilter(event.target.value);
    setPage(0); // Reset to first page when filtering
  };

  // Handle tracking number change
  const handleTrackingFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTrackingFilter(event.target.value);
  };

  // Handle status filter change
  const handleStatusFilterChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
    setPage(0); // Reset to first page when filtering
  };

  // Handle date filter changes
  const handleFromDateChange = (date: Date | null) => {
    setFromDate(date);
    setPage(0); // Reset to first page when filtering
  };

  const handleToDateChange = (date: Date | null) => {
    setToDate(date);
    setPage(0); // Reset to first page when filtering
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setStatusFilter('');
    setPhoneFilter('');
    setTrackingFilter('');
    setFromDate(null);
    setToDate(null);
    setPage(0);
  };

  // Handle search by tracking number
  const handleSearchByTracking = async () => {
    if (!trackingFilter) return;
    
    setIsSearchingTracking(true);
    try {
      const result = await searchOrderByTracking(trackingFilter);
      if (result) {
        navigate(`/orders/${result.id}`);
      }
    } catch (error) {
      console.error('Error searching by tracking:', error);
      // Set the error message
      const displayErrorMessage = error instanceof Error 
        ? error.message 
        : t('failedToFindOrderByTracking');
      
      // We'll create a temporary error state to show the error message
      const tempElement = document.createElement('div');
      tempElement.innerHTML = `
        <div style="background-color: #f8d7da; color: #721c24; padding: 10px; margin: 10px 0; border-radius: 4px; border: 1px solid #f5c6cb;">
          ${displayErrorMessage}
        </div>
      `;
      
      // Find the search field container
      const searchContainer = document.querySelector('input[value="' + trackingFilter + '"]')?.closest('.MuiGrid-item');
      if (searchContainer) {
        searchContainer.appendChild(tempElement);
        
        // Remove after 5 seconds
        setTimeout(() => {
          searchContainer.removeChild(tempElement);
        }, 5000);
      }
    } finally {
      setIsSearchingTracking(false);
    }
  };

  // Handle row click to navigate to order detail
  const handleRowClick = (orderId: string) => {
    console.log('Navigating to order detail with ID:', orderId);
    navigate(`/orders/${orderId}`);
  };

  // Handle delete order button click
  const handleDeleteClick = (event: React.MouseEvent, orderId: string) => {
    event.stopPropagation();
    setOrderToDelete(orderId);
    setDeleteDialogOpen(true);
  };
  
  // Wrapper functions for the OrdersTable component
  const handleOrderStatusUpdate = (orderId: string, status: OrderStatus) => {
    handleUpdateOrderStatus(orderId, { status })
      .catch(error => {
        console.error('Error updating order status:', error);
      });
  };

  const handleOrderDetailsUpdate = (orderId: string, field: string, value: string) => {
    handleUpdateOrderDetails(orderId, { [field]: value })
      .catch(error => {
        console.error('Error updating order details:', error);
      });
  };

  const handleShipmentUpdate = (orderId: string, field: string, value: string) => {
    const shipment = field === 'tracking_number' 
      ? { tracking_number: value, carrier: orders?.find(o => o.id === orderId)?.shipment?.carrier || '' }
      : { carrier: value, tracking_number: orders?.find(o => o.id === orderId)?.shipment?.tracking_number || '' };
    handleUpdateShipment(orderId, shipment)
      .catch(error => {
        console.error('Error updating shipment:', error);
      });
  };

  const handleOrderItemUpdate = (itemId: string, quantity: number) => {
    handleUpdateOrderItem(itemId, { quantity })
      .catch(error => {
        console.error('Error updating order item:', error);
      });
  };

  const handleOrderItemDelete = (itemId: string) => {
    handleDeleteOrderItem(itemId)
      .catch(error => {
        console.error('Error deleting order item:', error);
      });
  };
  
  // Handle confirm delete
  const handleConfirmDelete = () => {
    if (orderToDelete) {
      handleDeleteOrder(orderToDelete)
        .then(() => {
          refetchOrders();
        })
        .catch(error => {
          console.error('Error deleting order:', error);
        })
        .finally(() => {
          setDeleteDialogOpen(false);
          setOrderToDelete(null);
        });
    }
  };
  
  // Handle cancel delete
  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setOrderToDelete(null);
  };
  
  // Handle add order button click
  const handleAddOrderClick = () => {
    navigate('/orders/new');
  };
  
  // Handle retry loading orders
  const handleRetry = () => {
    clearError();
    refetchOrders();
  };
  
  // Convert API orders to the format expected by the OrdersTable component
  const formattedOrders: OrderDetail[] = (orders || []).map(order => ({
    id: order.id,
    customer_name: order.customer_name,
    customer_email: order.customer_email,
    customer_phone: order.customer_phone,
    shipping_address: order.shipping_address,
    shipping_ward: order.shipping_ward,
    shipping_district: order.shipping_district,
    shipping_city: order.shipping_city,
    shipping_country: order.shipping_country,
    payment_method: order.payment_method,
    status: order.status as OrderStatus,
    notes: order.notes,
    total: order.total,
    discount_amount: order.discount_amount,
    discount_reason: order.discount_reason,
    final_total: order.final_total,
    created_by: order.created_by,
    created_by_name: order.created_by_name,
    created_at: order.created_at,
    updated_at: order.updated_at,
    shipment: order.shipment ? {
      id: order.shipment.id,
      order_id: order.shipment.order_id,
      tracking_number: order.shipment.tracking_number,
      carrier: order.shipment.carrier,
      created_at: order.shipment.created_at,
      updated_at: order.shipment.updated_at
    } : null,
    items: (order.items || []).map(item => ({
      id: item.id,
      order_id: item.order_id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_image: item.product_image,
      inventory_id: item.inventory_id,
      size: item.size,
      color: item.color,
      price_id: item.price_id,
      price: item.price,
      currency: item.currency,
      quantity: item.quantity,
      subtotal: item.subtotal,
      notes: item.notes,
      created_at: item.created_at,
      updated_at: item.updated_at
    }))
  }));

  // Check if there are any active filters
  const hasActiveFilters = !!(statusFilter || phoneFilter || fromDate || toDate);

  // Render loading state
  if (isLoadingOrders) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <OrderHeader 
          statusFilter={statusFilter}
          phoneFilter={phoneFilter}
          trackingFilter={trackingFilter}
          fromDate={fromDate}
          toDate={toDate}
          isSearchingTracking={isSearchingTracking}
          onStatusFilterChange={handleStatusFilterChange}
          onPhoneFilterChange={handlePhoneFilterChange}
          onTrackingFilterChange={handleTrackingFilterChange}
          onFromDateChange={handleFromDateChange}
          onToDateChange={handleToDateChange}
          onClearFilters={handleClearFilters}
          onAddOrderClick={handleAddOrderClick}
          onSearchByTracking={handleSearchByTracking}
        />
        <LoadingOrders />
      </Container>
    );
  }
  
  // Render error state
  if (ordersError || errorMessage) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <OrderHeader 
          statusFilter={statusFilter}
          phoneFilter={phoneFilter}
          trackingFilter={trackingFilter}
          fromDate={fromDate}
          toDate={toDate}
          isSearchingTracking={isSearchingTracking}
          onStatusFilterChange={handleStatusFilterChange}
          onPhoneFilterChange={handlePhoneFilterChange}
          onTrackingFilterChange={handleTrackingFilterChange}
          onFromDateChange={handleFromDateChange}
          onToDateChange={handleToDateChange}
          onClearFilters={handleClearFilters}
          onAddOrderClick={handleAddOrderClick}
          onSearchByTracking={handleSearchByTracking}
        />
        <ErrorState 
          errorMessage={errorMessage || (ordersError ? String(ordersError) : t('errorLoadingOrders'))}
          onRetry={handleRetry}
        />
      </Container>
    );
  }
  
  // Render empty state
  if (!orders || orders.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <OrderHeader 
          statusFilter={statusFilter}
          phoneFilter={phoneFilter}
          trackingFilter={trackingFilter}
          fromDate={fromDate}
          toDate={toDate}
          isSearchingTracking={isSearchingTracking}
          onStatusFilterChange={handleStatusFilterChange}
          onPhoneFilterChange={handlePhoneFilterChange}
          onTrackingFilterChange={handleTrackingFilterChange}
          onFromDateChange={handleFromDateChange}
          onToDateChange={handleToDateChange}
          onClearFilters={handleClearFilters}
          onAddOrderClick={handleAddOrderClick}
          onSearchByTracking={handleSearchByTracking}
        />
        <NoOrdersFound 
          hasActiveFilters={hasActiveFilters}
          onAddOrderClick={handleAddOrderClick}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <OrderHeader 
        statusFilter={statusFilter}
        phoneFilter={phoneFilter}
        trackingFilter={trackingFilter}
        fromDate={fromDate}
        toDate={toDate}
        isSearchingTracking={isSearchingTracking}
        onStatusFilterChange={handleStatusFilterChange}
        onPhoneFilterChange={handlePhoneFilterChange}
        onTrackingFilterChange={handleTrackingFilterChange}
        onFromDateChange={handleFromDateChange}
        onToDateChange={handleToDateChange}
        onClearFilters={handleClearFilters}
        onAddOrderClick={handleAddOrderClick}
        onSearchByTracking={handleSearchByTracking}
      />
      
      <OrdersTable
        orders={formattedOrders}
        page={page}
        rowsPerPage={rowsPerPage}
        totalCount={total || 0}
        handleChangePage={handleChangePage}
        handleChangeRowsPerPage={handleChangeRowsPerPage}
        handleDeleteOrder={handleDeleteClick}
        handleUpdateStatus={handleOrderStatusUpdate}
        handleUpdateDetails={handleOrderDetailsUpdate}
        handleUpdateShipment={handleShipmentUpdate}
        handleUpdateOrderItem={handleOrderItemUpdate}
        handleDeleteOrderItem={handleOrderItemDelete}
        handleRowClick={handleRowClick}
      />
      
      <DeleteOrderDialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </Container>
  );
};

export default Orders; 