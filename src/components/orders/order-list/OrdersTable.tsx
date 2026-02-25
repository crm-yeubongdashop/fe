import React, { useState, useEffect } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Collapse,
  Box,
  Avatar,
  TextField,
  Select,
  MenuItem,
  SelectChangeEvent,
  Typography,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { useLanguage } from "../../../contexts/languageUtils";
import {
  OrdersTableProps,
  OrderStatus,
  OrderDetail,
} from "./types";
import { formatImageUrl } from "../../../utils/imageUtils";

// Row component for order
const OrderRow: React.FC<{
  order: OrderDetail;
  handleDeleteOrder: (event: React.MouseEvent, orderId: string) => void;
  handleUpdateStatus: (orderId: string, status: OrderStatus) => void;
  handleUpdateDetails: (orderId: string, field: string, value: string) => void;
  handleUpdateShipment: (orderId: string, field: string, value: string) => void;
  handleUpdateOrderItem: (itemId: string, quantity: number) => void;
  handleDeleteOrderItem: (itemId: string) => void;
  handleEditOrder: (orderId: string) => void;
  formatDate: (date: string) => string;
  t: (key: string) => string;
}> = ({
  order,
  handleDeleteOrder,
  handleUpdateStatus,
  handleUpdateDetails,
  handleUpdateShipment,
  handleUpdateOrderItem,
  handleDeleteOrderItem,
  handleEditOrder,
  formatDate,
  t,
}) => {
  const [open, setOpen] = useState(false);
  const carrierInitialized = React.useRef(false);

  const handleFieldChange = (field: string, value: string) => {
    if (field === "tracking_number" || field === "carrier") {
      handleUpdateShipment(order.id, field, value);
    } else {
      handleUpdateDetails(order.id, field, value);
    }
  };

  const handleStatusChange = (event: SelectChangeEvent<string>) => {
    const newStatus = event.target.value as OrderStatus;
    
    // First update the status
    handleUpdateStatus(order.id, newStatus);
    
    // Then check if we need to set carrier based on status
    const needToSetCarrier = 
      (newStatus === 'shipment_requested' || newStatus === 'packed' || newStatus === 'picked' || newStatus === 'delivering') && 
      (!order.shipment?.carrier || order.shipment.carrier === '');
    
    if (needToSetCarrier && !carrierInitialized.current) {
      carrierInitialized.current = true;
      // Use setTimeout to avoid potential race conditions with the status update
      setTimeout(() => {
        handleUpdateShipment(order.id, "carrier", "GHN");
      }, 100);
    }
  };

  // Initialize carrier once when component mounts but only if needed
  useEffect(() => {
    // Reset the ref when order changes
    carrierInitialized.current = false;
    
    const needsCarrier = 
      (order.status === 'shipment_requested' || 
       order.status === 'packed' || 
       order.status === 'picked' ||
       order.status === 'delivering');
       
    const hasNoCarrier = 
      !order.shipment?.carrier || 
      order.shipment.carrier === '';
      
    // Only initialize if no carrier set and we haven't tried to initialize yet
    if (needsCarrier && hasNoCarrier && !carrierInitialized.current) {
      carrierInitialized.current = true;
      handleUpdateShipment(order.id, "carrier", "GHN");
    }
  }, [order.id]);

  return (
    <>
      <TableRow
        hover
        sx={{ cursor: "pointer", "& > *": { borderBottom: "unset" } }}
        onClick={() => setOpen(!open)}
      >
        <TableCell>
          <IconButton aria-label="expand row" size="small">
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <TextField
            size="small"
            value={order.customer_name}
            onChange={(e) => handleFieldChange("customer_name", e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        </TableCell>
        <TableCell>
          <TextField
            size="small"
            value={order.customer_phone}
            onChange={(e) =>
              handleFieldChange("customer_phone", e.target.value)
            }
            onClick={(e) => e.stopPropagation()}
          />
        </TableCell>
        <TableCell>{order.final_total.toFixed(2)}</TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Select
            size="small"
            value={order.status}
            onChange={handleStatusChange}
            sx={{ minWidth: 120 }}
          >
            <MenuItem value="shipment_requested">
              <Chip
                label={t("shipmentRequested")}
                color="secondary"
                size="small"
              />
            </MenuItem>
            <MenuItem value="packed">
              <Chip label={t("packed")} color="default" size="small" />
            </MenuItem>
            <MenuItem value="picked">
              <Chip label={t("picked")} color="info" size="small" />
            </MenuItem>
            <MenuItem value="delivering">
              <Chip label={t("delivering")} color="primary" size="small" />
            </MenuItem>
            <MenuItem value="delivered">
              <Chip label={t("delivered")} color="success" size="small" />
            </MenuItem>
            <MenuItem value="return_processing">
              <Chip
                label={t("returnProcessing")}
                color="warning"
                size="small"
              />
            </MenuItem>
            <MenuItem value="returned">
              <Chip label={t("returned")} color="error" size="small" />
            </MenuItem>
            <MenuItem value="canceled">
              <Chip label={t("canceled")} color="error" size="small" />
            </MenuItem>
          </Select>
        </TableCell>
        <TableCell>
          <TextField
            size="small"
            value={order.shipment?.tracking_number || ""}
            onChange={(e) =>
              handleFieldChange("tracking_number", e.target.value)
            }
            placeholder={t("trackingNumber")}
            onClick={(e) => e.stopPropagation()}
          />
        </TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Select
            size="small"
            value={order.shipment?.carrier || ""}
            onChange={(e) => handleFieldChange("carrier", e.target.value)}
            sx={{ minWidth: 100 }}
          >
            <MenuItem value="GHN">{t("GHN")}</MenuItem>
            <MenuItem value="GHTK">{t("GHTK")}</MenuItem>
            <MenuItem value="KHAC">{t("KHAC")}</MenuItem>
          </Select>
        </TableCell>
        <TableCell>{formatDate(order.created_at)}</TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleEditOrder(order.id)}
              sx={{ mx: 0.5 }}
            >
              <EditIcon />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              onClick={(e) => handleDeleteOrder(e, order.id)}
              sx={{ mx: 0.5 }}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ m: 2 }}>
              {order.notes && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    {t("orderNotes")}:
                  </Typography>
                  <Typography variant="body2">
                    {order.notes}
                  </Typography>
                </Box>
              )}
            </Box>
            <Table size="small" aria-label="order items">
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Image</TableCell>
                  <TableCell>Size</TableCell>
                  <TableCell>Color</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Currency</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Subtotal</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.product_name}</TableCell>
                    <TableCell>
                      <Avatar
                        src={
                          formatImageUrl(item.product_image) ||
                          "/placeholder-product.jpg"
                        }
                        alt={item.product_name}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                        onError={(e) => {
                          console.warn(
                            `Failed to load image for product ${item.product_name}:`,
                            item.product_image,
                          );
                          (e.target as HTMLImageElement).src =
                            "/placeholder-product.jpg";
                        }}
                      />
                    </TableCell>
                    <TableCell>{item.size}</TableCell>
                    <TableCell>{item.color}</TableCell>
                    <TableCell>{item.price.toFixed(2)}</TableCell>
                    <TableCell>{item.currency}</TableCell>
                    <TableCell>
                      <TextField
                        type="number"
                        size="small"
                        value={item.quantity}
                        onChange={(e) =>
                          handleUpdateOrderItem(item.id, parseInt(e.target.value) || 1)
                        }
                        inputProps={{ min: 1 }}
                        sx={{ width: 80 }}
                      />
                    </TableCell>
                    <TableCell>{item.subtotal.toFixed(2)}</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteOrderItem(item.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

// Main OrdersTable component
const OrdersTable: React.FC<OrdersTableProps> = ({
  orders,
  page,
  rowsPerPage,
  totalCount,
  handleChangePage,
  handleChangeRowsPerPage,
  handleDeleteOrder,
  handleUpdateStatus,
  handleUpdateDetails,
  handleUpdateShipment,
  handleUpdateOrderItem,
  handleDeleteOrderItem,
  handleRowClick,
}) => {
  const { t } = useLanguage();

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Handle edit order click
  const handleEditOrder = (orderId: string) => {
    handleRowClick(orderId);
  };

  return (
    <Paper sx={{ width: "100%", overflow: "hidden" }}>
      <TableContainer sx={{ maxHeight: "calc(100vh - 250px)" }}>
        <Table stickyHeader aria-label="orders table">
          <TableHead>
            <TableRow>
              <TableCell style={{ width: "50px" }} />
              <TableCell>{t("name")}</TableCell>
              <TableCell>{t("phone")}</TableCell>
              <TableCell>{t("total")}</TableCell>
              <TableCell>{t("status")}</TableCell>
              <TableCell>{t("trackingNumber")}</TableCell>
              <TableCell>{t("carrier")}</TableCell>
              <TableCell>{t("date")}</TableCell>
              <TableCell align="right">{t("actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                handleDeleteOrder={handleDeleteOrder}
                handleUpdateStatus={handleUpdateStatus}
                handleUpdateDetails={handleUpdateDetails}
                handleUpdateShipment={handleUpdateShipment}
                handleUpdateOrderItem={handleUpdateOrderItem}
                handleDeleteOrderItem={handleDeleteOrderItem}
                handleEditOrder={handleEditOrder}
                formatDate={formatDate}
                t={t}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={totalCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};

export default OrdersTable;
