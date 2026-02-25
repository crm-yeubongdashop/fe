import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Divider,
  CircularProgress,
  Alert,
  Chip,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Popover,
  Snackbar,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Delete as DeleteIcon,
  Inventory as InventoryIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useLanguage } from "../contexts/languageUtils";
import { useOrderDetail } from "../hooks/useOrderDetail";
import { useProduct } from "../hooks/useProduct";
import { formatImageUrl } from "../utils/imageUtils";
import { OrderItem, Order } from "../store/features/order/types";
import { InventoryItem } from "../components/orders/add-order";

// InventorySelector component
interface InventorySelectorProps {
  inventoryAnchorEl: HTMLButtonElement | null;
  inventorySearch: string;
  filteredInventory: InventoryItem[];
  handleInventoryClose: () => void;
  handleInventorySearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddInventoryItem: (item: InventoryItem) => void;
}

const InventorySelector: React.FC<InventorySelectorProps> = ({
  inventoryAnchorEl,
  inventorySearch,
  filteredInventory,
  handleInventoryClose,
  handleInventorySearch,
  handleAddInventoryItem,
}) => {
  const { t } = useLanguage();
  const open = Boolean(inventoryAnchorEl);

  return (
    <Popover
      open={open}
      anchorEl={inventoryAnchorEl}
      onClose={handleInventoryClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      PaperProps={{
        sx: { width: 400, maxHeight: 500 },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          {t("selectInventoryItem")}
        </Typography>

        <TextField
          fullWidth
          placeholder={t("searchInventory")}
          value={inventorySearch}
          onChange={handleInventorySearch}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          size="small"
          sx={{ mb: 2 }}
        />

        <Divider />

        {filteredInventory.length === 0 ? (
          <Typography variant="body2" sx={{ py: 2, textAlign: "center" }}>
            {t("noInventoryFound")}
          </Typography>
        ) : (
          <Box sx={{ maxHeight: 350, overflow: "auto" }}>
            {filteredInventory.map((item) => (
              <Box
                key={item.id}
                sx={{
                  p: 1,
                  borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
                  "&:hover": {
                    bgcolor: "rgba(0, 0, 0, 0.04)",
                    cursor: "pointer",
                  },
                }}
                onClick={() => {
                  handleAddInventoryItem(item);
                  handleInventoryClose();
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Box
                    component="img"
                    src={item.product_image}
                    alt={item.product_name}
                    sx={{
                      width: 48,
                      height: 48,
                      mr: 2,
                      objectFit: "cover",
                      borderRadius: 1,
                    }}
                  />
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="body1">
                        {item.product_name}
                      </Typography>
                      <Typography variant="body2" color="primary">
                        ${item.price.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{ display: "flex", alignItems: "center", mt: 0.5 }}
                    >
                      <Chip
                        label={`${t("size")}: ${item.size}`}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, fontSize: "0.7rem" }}
                      />
                      <Chip
                        label={`${t("color")}: ${item.color}`}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, fontSize: "0.7rem" }}
                      />
                      <Chip
                        label={`${t("stock")}: ${item.quantity}`}
                        size="small"
                        color={item.quantity > 0 ? "success" : "error"}
                        sx={{ fontSize: "0.7rem" }}
                      />
                    </Box>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Popover>
  );
};

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const isValidOrderId = id && id.trim() !== '' && id !== 'undefined';
  
  const {
    order,
    isLoading,
    error,
    isSubmitting,
    errorMessage,
    successMessage,
    handleSaveOrder,
    updateOrderItem,
    deleteOrderItem,
    deleteOrder,
    calculateOrderTotals,
    clearSuccess,
    addOrderItem: addItemToOrder,
  } = useOrderDetail(id || '');

  const { useProducts } = useProduct();
  const { products, isLoading: isLoadingProducts } = useProducts({
    page: 1,
    page_size: 100,
  });

  const [editedOrder, setEditedOrder] = useState<Order | null>(null);

  const [inventoryAnchorEl, setInventoryAnchorEl] =
    useState<HTMLButtonElement | null>(null);
  const [inventorySearch, setInventorySearch] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [deleteOrderDialogOpen, setDeleteOrderDialogOpen] = useState(false);

  // Notification system
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Effect to handle success and error messages
  useEffect(() => {
    if (successMessage) {
      setNotification({
        open: true,
        message: successMessage,
        severity: 'success'
      });
    } else if (errorMessage) {
      setNotification({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    }
  }, [successMessage, errorMessage]);

  const handleNotificationClose = () => {
    setNotification(prev => ({ ...prev, open: false }));
    if (notification.severity === 'success') {
      clearSuccess();
    }
  };

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order });
    }
  }, [order]);

  const { subtotal = 0, total = 0 } = order
    ? calculateOrderTotals(order)
    : { subtotal: 0, total: 0 };

  const inventoryItems: InventoryItem[] = (products || [])
    .filter(
      (product) =>
        Array.isArray(product.inventories) &&
        product.inventories.length > 0 &&
        Array.isArray(product.prices) &&
        product.prices.length > 0,
    )
    .flatMap((product) =>
      product.inventories.map((inventory) => ({
        id: inventory.id,
        product_id: product.id,
        product_name: product.name,
        product_image: formatImageUrl(
          product.images?.find((img) => img.is_primary)?.url || "",
        ),
        size: inventory.size || "",
        color: inventory.color || "",
        price: product.prices[0]?.price || 0,
        quantity: inventory.quantity || 0,
      })),
    );

  const filteredInventory = inventorySearch
    ? inventoryItems.filter(
        (item) =>
          item.product_name
            .toLowerCase()
            .includes(inventorySearch.toLowerCase()) ||
          item.size.toLowerCase().includes(inventorySearch.toLowerCase()) ||
          item.color.toLowerCase().includes(inventorySearch.toLowerCase()),
      )
    : inventoryItems;

  const handleFieldChange = (field: string, value: string | number) => {
    if (!editedOrder) return;

    setEditedOrder({
      ...editedOrder,
      [field]: value,
    });
  };

  const handleShipmentChange = (field: string, value: string) => {
    if (!editedOrder || !editedOrder.shipment) return;

    setEditedOrder({
      ...editedOrder,
      shipment: {
        ...editedOrder.shipment,
        [field]: value,
      },
    });
  };

  const handleStatusChange = (value: string) => {
    if (!editedOrder) return;

    // Create updated order with new status
    const updatedOrder = {
      ...editedOrder,
      status: value
    };

    // Set default carrier for shipping-related statuses if not already set
    if ((value === 'shipment_requested' || value === 'packed' || value === 'picked' || value === 'delivering') && 
        (!editedOrder.shipment?.carrier || editedOrder.shipment.carrier === '')) {
      
      // If shipment exists, update the carrier
      if (editedOrder.shipment) {
        // If shipment exists, set the carrier to GHN (matching server expectations)
        updatedOrder.shipment = {
          ...editedOrder.shipment,
          carrier: 'GHN'
        };
        
        // Display notification about carrier update
        setNotification({
          open: true,
          message: t("carrierSetToGHN"),
          severity: 'info'
        });
      } else {
        // If shipment doesn't exist, we'll create one with GHN
        updatedOrder.shipment = {
          id: '', // Will be generated by server
          order_id: editedOrder.id,
          tracking_number: '',
          carrier: 'GHN',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        // Notify user about carrier creation
        setNotification({
          open: true,
          message: t("shipmentCreatedWithGHN"),
          severity: 'info'
        });
      }
    }

    setEditedOrder(updatedOrder);
  };

  const handleInventoryClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setInventoryAnchorEl(event.currentTarget);
    setInventorySearch("");
  };

  const handleInventoryClose = () => {
    setInventoryAnchorEl(null);
  };

  const handleInventorySearch = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setInventorySearch(event.target.value);
  };

  const handleAddInventoryItem = async (inventoryItem: InventoryItem) => {
    if (!id) return;

    try {
      // Call the actual API function from the hook
      await addItemToOrder({
        inventory_id: inventoryItem.id, 
        quantity: 1
      });
      handleInventoryClose();
      // Show success notification
      setNotification({
        open: true,
        message: t('itemAddedSuccessfully') || 'Item added successfully',
        severity: 'success'
      });
    } catch (error) {
      console.error("Error adding inventory item:", error);
      // Display error notification
      setNotification({ 
        open: true, 
        message: typeof error === 'string' ? error : t('errorAddingItem') || 'Error adding item',
        severity: 'error' 
      });
    }
  };

  const handleItemQuantityChange = async (itemId: string, quantity: number) => {
    if (quantity < 1) return; // Prevent invalid quantities
    
    try {
      // Optimistically update the UI
      if (editedOrder && editedOrder.items) {
        const updatedItems = editedOrder.items.map(item => {
          if (item.id === itemId) {
            const newPrice = item.price;
            return {
              ...item,
              quantity: quantity,
              subtotal: newPrice * quantity
            };
          }
          return item;
        });
        
        setEditedOrder({
          ...editedOrder,
          items: updatedItems
        });
      }
      
      // Make the actual API call
      await updateOrderItem(itemId, quantity);
    } catch (error) {
      console.error("Error updating order item:", error);
      // If the API call fails, refetch to restore the correct state
      if (order) {
        setEditedOrder({ ...order });
      }
    }
  };

  const handleDeleteItemClick = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDeleteItem = async () => {
    if (!itemToDelete || !editedOrder) return;
    
    try {
      // Optimistically update the UI
      const updatedItems = editedOrder.items.filter(item => item.id !== itemToDelete);
      setEditedOrder({
        ...editedOrder,
        items: updatedItems
      });
      
      // Make the actual API call
      await deleteOrderItem(itemToDelete);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error) {
      console.error("Error deleting order item:", error);
      // If the API call fails, refetch to restore the correct state
      if (order) {
        setEditedOrder({ ...order });
      }
    }
  };

  const handleDeleteOrderClick = () => {
    setDeleteOrderDialogOpen(true);
  };

  const handleConfirmDeleteOrder = async () => {
    try {
      await deleteOrder();
      setDeleteOrderDialogOpen(false);
      navigate("/orders");
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  const handleSave = async () => {
    if (!editedOrder) return;

    try {
      const success = await handleSaveOrder(editedOrder);
      if (success) {
        // Success message is now handled by the hook
      }
    } catch (error) {
      console.error("Error saving order:", error);
    }
  };

  if (!isValidOrderId) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/orders")}
            sx={{ mr: 2 }}
          >
            {t("backToOrders")}
          </Button>
        </Box>
        <Alert severity="error">
          {t("invalidOrderId")}: {id}
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate("/orders")}
            sx={{ ml: 2 }}
          >
            {t("backToOrders")}
          </Button>
        </Alert>
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
          }}
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/orders")}
            sx={{ mr: 2 }}
          >
            {t("backToOrders")}
          </Button>
        </Box>
        <Alert severity="error">
          {t("errorLoadingOrder")}: {String(error)}
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate("/orders")}
            sx={{ ml: 2 }}
          >
            {t("backToOrders")}
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!editedOrder) {
    return null;
  }

  const statusOptions = [
    {
      value: "shipment_requested",
      label: t("shipmentRequested"),
      color: "info",
    },
    { value: "packed", label: t("packed"), color: "info" },
    { value: "picked", label: t("picked"), color: "info" },
    { value: "delivering", label: t("delivering"), color: "primary" },
    { value: "delivered", label: t("delivered"), color: "success" },
    {
      value: "return_processing",
      label: t("returnProcessing"),
      color: "warning",
    },
    { value: "returned", label: t("returned"), color: "error" },
    { value: "canceled", label: t("canceled"), color: "error" },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/orders")}
          sx={{ mr: 2 }}
        >
          {t("backToOrders")}
        </Button>
        <Typography variant="h4">{t("orderDetails")}</Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={handleDeleteOrderClick}
          sx={{ mr: 2 }}
        >
          {t("deleteOrder")}
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={
            isSubmitting ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              <SaveIcon />
            )
          }
          onClick={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting ? t("saving") : t("saveChanges")}
        </Button>
      </Box>

      {/* Success and Error Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleNotificationClose} severity={notification.severity} sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t("customerInformation")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("customerName")}
                  value={editedOrder.customer_name}
                  onChange={(e) =>
                    handleFieldChange("customer_name", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("customerEmail")}
                  value={editedOrder.customer_email || ""}
                  onChange={(e) =>
                    handleFieldChange("customer_email", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("customerPhone")}
                  value={editedOrder.customer_phone || ""}
                  onChange={(e) =>
                    handleFieldChange("customer_phone", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t("shippingInformation")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("shippingAddress")}
                  value={editedOrder.shipping_address}
                  onChange={(e) =>
                    handleFieldChange("shipping_address", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("shippingWard")}
                  value={editedOrder.shipping_ward || ""}
                  onChange={(e) =>
                    handleFieldChange("shipping_ward", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("shippingDistrict")}
                  value={editedOrder.shipping_district || ""}
                  onChange={(e) =>
                    handleFieldChange("shipping_district", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("shippingCity")}
                  value={editedOrder.shipping_city}
                  onChange={(e) =>
                    handleFieldChange("shipping_city", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("shippingCountry")}
                  value={editedOrder.shipping_country}
                  onChange={(e) =>
                    handleFieldChange("shipping_country", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t("orderStatusAndPayment")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label={t("orderStatus")}
                  value={editedOrder.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  margin="normal"
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Chip
                        label={option.label}
                        color={
                          option.color as
                            | "default"
                            | "primary"
                            | "secondary"
                            | "error"
                            | "info"
                            | "success"
                            | "warning"
                        }
                        size="small"
                        sx={{ minWidth: 120 }}
                      />
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("paymentMethod")}
                  value={editedOrder.payment_method}
                  onChange={(e) =>
                    handleFieldChange("payment_method", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("orderNotes")}
                  value={editedOrder.notes || ""}
                  onChange={(e) => handleFieldChange("notes", e.target.value)}
                  margin="normal"
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t("shipmentInformation")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t("trackingNumber")}
                  value={editedOrder.shipment?.tracking_number || ""}
                  onChange={(e) =>
                    handleShipmentChange("tracking_number", e.target.value)
                  }
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label={t("carrier")}
                  value={editedOrder.shipment?.carrier || ""}
                  onChange={(e) =>
                    handleShipmentChange("carrier", e.target.value)
                  }
                  margin="normal"
                  disabled={editedOrder.status === 'picked' || editedOrder.status === 'delivering' || editedOrder.status === 'delivered'}
                  helperText={
                    (editedOrder.status === 'picked' || editedOrder.status === 'delivering' || editedOrder.status === 'delivered') 
                      ? t("carrierLockedForShippedOrders") 
                      : ""
                  }
                >
                  <MenuItem value="GHN">{t("GHN")}</MenuItem>
                  <MenuItem value="GHTK">{t("GHTK")}</MenuItem>
                  <MenuItem value="KHAC">{t("KHAC")}</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h6">{t("orderItems")}</Typography>
              <Button
                variant="outlined"
                startIcon={<InventoryIcon />}
                onClick={handleInventoryClick}
                disabled={isSubmitting || isLoadingProducts}
              >
                {t("addItem")}
              </Button>
            </Box>

            {!order.items || order.items.length === 0 ? (
              <Typography variant="body1" color="text.secondary" sx={{ my: 2 }}>
                {t("noItemsInOrder")}
              </Typography>
            ) : (
              <Box sx={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          textAlign: "left",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("product")}
                      </th>
                      <th
                        style={{
                          textAlign: "left",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("details")}
                      </th>
                      <th
                        style={{
                          textAlign: "right",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("price")}
                      </th>
                      <th
                        style={{
                          textAlign: "right",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("quantity")}
                      </th>
                      <th
                        style={{
                          textAlign: "right",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("subtotal")}
                      </th>
                      <th
                        style={{
                          textAlign: "center",
                          padding: "8px",
                          borderBottom: "1px solid rgba(224, 224, 224, 1)",
                        }}
                      >
                        {t("actions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item: OrderItem) => (
                      <tr key={item.id}>
                        <td
                          style={{
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Box
                              component="img"
                              src={formatImageUrl(item.product_image)}
                              alt={item.product_name}
                              sx={{
                                width: 40,
                                height: 40,
                                mr: 1,
                                objectFit: "cover",
                                borderRadius: 1,
                              }}
                            />
                            <Typography variant="body2">
                              {item.product_name}
                            </Typography>
                          </Box>
                        </td>
                        <td
                          style={{
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          <Typography variant="body2">
                            {t("size")}: {item.size || "-"} | {t("color")}:{" "}
                            {item.color || "-"}
                          </Typography>
                        </td>
                        <td
                          style={{
                            textAlign: "right",
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          ${item.price.toFixed(2)}
                        </td>
                        <td
                          style={{
                            textAlign: "right",
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <TextField
                              type="number"
                              size="small"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemQuantityChange(
                                  item.id,
                                  parseInt(e.target.value) || 1,
                                )
                              }
                              InputProps={{
                                inputProps: {
                                  min: 1,
                                  style: { textAlign: "center" },
                                },
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <IconButton
                                      size="small"
                                      onClick={() => 
                                        handleItemQuantityChange(
                                          item.id, 
                                          Math.max(1, item.quantity - 1)
                                        )
                                      }
                                    >
                                      -
                                    </IconButton>
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      size="small"
                                      onClick={() => 
                                        handleItemQuantityChange(
                                          item.id, 
                                          item.quantity + 1
                                        )
                                      }
                                    >
                                      +
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                              sx={{ width: "120px" }}
                            />
                          </Box>
                        </td>
                        <td
                          style={{
                            textAlign: "right",
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          ${item.subtotal.toFixed(2)}
                        </td>
                        <td
                          style={{
                            textAlign: "center",
                            padding: "8px",
                            borderBottom: "1px solid rgba(224, 224, 224, 1)",
                          }}
                        >
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteItemClick(item.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              {t("orderSummary")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body1">{t("subtotal")}:</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body1" align="right">
                  ${subtotal.toFixed(2)}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t("discountAmount")}
                  type="number"
                  value={editedOrder.discount_amount || 0}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value) || 0;
                    handleFieldChange("discount_amount", value);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
                    ),
                  }}
                  size="small"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label={t("discountReason")}
                  value={editedOrder.discount_reason || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    handleFieldChange("discount_reason", value);
                  }}
                  size="small"
                  multiline
                  rows={2}
                  sx={{ mb: 2 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="h6">{t("total")}:</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="h6" align="right">
                  ${total.toFixed(2)}
                </Typography>
              </Grid>
            </Grid>

            <Box
              sx={{ mt: 3, pt: 3, borderTop: "1px solid rgba(0, 0, 0, 0.12)" }}
            >
              <Typography variant="body2" color="text.secondary">
                {t("orderCreatedBy")}: {order.created_by_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("orderCreatedAt")}:{" "}
                {new Date(order.created_at).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("lastUpdated")}:{" "}
                {new Date(order.updated_at).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("orderId")}: {order.id}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {inventoryAnchorEl && (
        <InventorySelector
          inventoryAnchorEl={inventoryAnchorEl}
          inventorySearch={inventorySearch}
          filteredInventory={filteredInventory}
          handleInventoryClose={handleInventoryClose}
          handleInventorySearch={handleInventorySearch}
          handleAddInventoryItem={handleAddInventoryItem}
        />
      )}

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>{t("confirmDeleteItem")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("deleteItemConfirmation")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={handleConfirmDeleteItem} color="error" autoFocus>
            {t("delete")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteOrderDialogOpen}
        onClose={() => setDeleteOrderDialogOpen(false)}
      >
        <DialogTitle>{t("confirmDeleteOrder")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("deleteOrderConfirmation")}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOrderDialogOpen(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={handleConfirmDeleteOrder} color="error" autoFocus>
            {t("delete")}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderDetail;
