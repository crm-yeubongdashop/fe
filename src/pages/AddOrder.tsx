import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Alert,
  CircularProgress,
  Container,
  Divider,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/languageUtils';
import { useProduct } from '../hooks/useProduct';
import { useOrders } from '../hooks/useOrders';
import { formatImageUrl } from '../utils/imageUtils';
import { 
  CustomerForm, 
  ShippingForm, 
  OrderItemsTable, 
  InventorySelector,
  OrderFormData,
  OrderItem,
  InventoryItem
} from '../components/orders/add-order';

const AddOrderPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { useProducts } = useProduct();
  const { handleCreateOrder } = useOrders();
  
  // Form state
  const [formData, setFormData] = useState<OrderFormData>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    shipping_ward: '',
    shipping_district: '',
    shipping_city: '',
    shipping_country: '',
    payment_method: 'cash',
    status: 'shipment_requested',
    notes: '',
    discount_amount: 0,
    discount_reason: '',
    items: [],
  });
  
  // UI state
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Inventory dropdown state
  const [inventoryAnchorEl, setInventoryAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [inventorySearch, setInventorySearch] = useState('');
  
  // Get products data
  const { products, isLoading: isLoadingProducts, error: productsError } = useProducts({
    page: 1,
    page_size: 100 // Get all products for now, we can implement pagination later if needed
  });

  // Early return if loading or error
  if (isLoadingProducts) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (productsError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {t('errorLoadingProducts')}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/orders')}
        >
          {t('back')}
        </Button>
      </Container>
    );
  }

  // Transform products data into inventory items
  const inventoryItems: InventoryItem[] = (products || [])
    .filter(product => 
      Array.isArray(product.inventories) && 
      product.inventories.length > 0 && 
      Array.isArray(product.prices) && 
      product.prices.length > 0
    )
    .flatMap(product => 
      product.inventories.map(inventory => ({
        id: inventory.id,
        product_id: product.id,
        product_name: product.name,
        product_image: formatImageUrl(product.images?.find(img => img.is_primary)?.url || ''),
        size: inventory.size || '',
        color: inventory.color || '',
        price: product.prices[0]?.price || 0,
        quantity: inventory.quantity || 0
      }))
    );
  
  // Filter inventory items based on search
  const filteredInventory = inventorySearch
    ? inventoryItems.filter(item => 
        item.product_name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
        item.size.toLowerCase().includes(inventorySearch.toLowerCase()) ||
        item.color.toLowerCase().includes(inventorySearch.toLowerCase())
      )
    : inventoryItems;
  
  // Calculate totals
  const subtotal = formData.items.reduce((sum, item) => sum + item.subtotal, 0);
  const total = subtotal - formData.discount_amount;
  
  // Handle form field changes
  const handleChange = (field: string, value: string | number) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };
  
  // Handle inventory button click
  const handleInventoryClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setInventoryAnchorEl(event.currentTarget);
    setInventorySearch('');
  };
  
  // Handle inventory dropdown close
  const handleInventoryClose = () => {
    setInventoryAnchorEl(null);
  };
  
  // Handle inventory search
  const handleInventorySearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInventorySearch(event.target.value);
  };
  
  // Handle add inventory item to order
  const handleAddInventoryItem = (inventoryItem: InventoryItem) => {
    // Check if item already exists in order
    const existingItemIndex = formData.items.findIndex(item => 
      item.inventory_id === inventoryItem.id
    );
    
    if (existingItemIndex >= 0) {
      // Update quantity if item already exists
      const updatedItems = [...formData.items];
      const existingItem = updatedItems[existingItemIndex];
      const newQuantity = existingItem.quantity + 1;
      const newSubtotal = inventoryItem.price * newQuantity;
      
      updatedItems[existingItemIndex] = {
        ...existingItem,
        quantity: newQuantity,
        subtotal: newSubtotal
      };
      
      setFormData({
        ...formData,
        items: updatedItems
      });
    } else {
      // Add new item
      const newItem: OrderItem = {
        id: `temp-${Date.now()}`, // Temporary ID, will be replaced by API
        inventory_id: inventoryItem.id,
        product_id: inventoryItem.product_id,
        product_name: inventoryItem.product_name,
        product_image: formatImageUrl(inventoryItem.product_image),
        size: inventoryItem.size,
        color: inventoryItem.color,
        price: inventoryItem.price,
        quantity: 1,
        subtotal: inventoryItem.price
      };
      
      setFormData({
        ...formData,
        items: [...formData.items, newItem]
      });
    }
  };
  
  // Handle item quantity change
  const handleItemQuantityChange = (itemId: string, quantity: number) => {
    const updatedItems = formData.items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity,
          subtotal: item.price * quantity
        };
      }
      return item;
    });
    
    setFormData({
      ...formData,
      items: updatedItems
    });
  };
  
  // Handle delete item
  const handleDeleteItem = (itemId: string) => {
    const updatedItems = formData.items.filter(item => item.id !== itemId);
    
    setFormData({
      ...formData,
      items: updatedItems
    });
  };
  
  // Handle save order
  const handleSaveOrder = async () => {
    // Validate form
    if (!formData.customer_name || !formData.customer_phone ||
        !formData.shipping_address || !formData.shipping_city || !formData.shipping_country ||
        formData.items.length === 0) {
      setError(t('pleaseCompleteAllRequiredFields'));
      return;
    }
    
    // Save order
    try {
      setSaving(true);
      setError(null);
      
      // Prepare order data
      const orderData = {
        payment_method: formData.payment_method,
        status: formData.status,
        notes: formData.notes,
        discount_amount: formData.discount_amount,
        discount_reason: formData.discount_reason,
        items: formData.items.map(item => ({
          inventory_id: item.inventory_id,
          quantity: item.quantity
        })),
        shipping_address: formData.shipping_address,
        shipping_ward: formData.shipping_ward,
        shipping_district: formData.shipping_district,
        shipping_city: formData.shipping_city,
        shipping_country: formData.shipping_country,
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone
      };
      
      await handleCreateOrder(orderData);
      
      // Navigate back to orders list
      navigate('/orders');
    } catch (err) {
      setError(t('errorSavingOrder'));
      console.error('Error saving order:', err);
    } finally {
      setSaving(false);
    }
  };
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/orders')}
          sx={{ mr: 2 }}
        >
          {t('back')}
        </Button>
        <Typography variant="h4">{t('addNewOrder')}</Typography>
      </Box>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={3}>
        {/* Customer and Shipping Information */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <CustomerForm 
              formData={formData}
              handleChange={handleChange}
            />
          </Paper>
          
          <Paper sx={{ p: 3 }}>
            <ShippingForm 
              formData={formData}
              handleChange={handleChange}
            />
          </Paper>
        </Grid>
        
        {/* Order Items and Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">{t('orderItems')}</Typography>
              <Button
                variant="outlined"
                startIcon={<InventoryIcon />}
                onClick={handleInventoryClick}
                disabled={isLoadingProducts}
              >
                {t('addItem')}
              </Button>
            </Box>
            
            <OrderItemsTable
              items={formData.items}
              handleItemQuantityChange={handleItemQuantityChange}
              handleDeleteItem={handleDeleteItem}
            />
            
            <Divider sx={{ my: 3 }} />
            
            <Box sx={{ mt: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1">{t('subtotal')}:</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body1" align="right">${subtotal.toFixed(2)}</Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={t('discountAmount')}
                    type="number"
                    value={formData.discount_amount}
                    onChange={(e) => handleChange('discount_amount', parseFloat(e.target.value) || 0)}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    size="small"
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label={t('discountReason')}
                    value={formData.discount_reason}
                    onChange={(e) => handleChange('discount_reason', e.target.value)}
                    size="small"
                    multiline
                    rows={2}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6">{t('total')}:</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6" align="right">${total.toFixed(2)}</Typography>
                </Grid>
              </Grid>
            </Box>
          </Paper>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              onClick={handleSaveOrder}
              disabled={saving || isLoadingProducts}
            >
              {saving ? t('saving') : t('saveOrder')}
            </Button>
          </Box>
        </Grid>
      </Grid>
      
      {/* Inventory Selector Popover */}
      <InventorySelector
        inventoryAnchorEl={inventoryAnchorEl}
        inventorySearch={inventorySearch}
        filteredInventory={filteredInventory}
        handleInventoryClose={handleInventoryClose}
        handleInventorySearch={handleInventorySearch}
        handleAddInventoryItem={handleAddInventoryItem}
      />
    </Container>
  );
};

export default AddOrderPage;