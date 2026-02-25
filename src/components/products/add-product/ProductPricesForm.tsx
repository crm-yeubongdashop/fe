import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  IconButton,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { 
  addPrice, 
  addMultiplePrices, 
  removePrice 
} from '../../../store/features/product';
import { RootState } from '../../../store';

interface PriceRequest {
  price: number;
  currency: string;
  end_date?: string | null;
}

interface MultiplePriceState {
  items: PriceRequest[];
}

interface ProductPricesFormProps {
  currencies: string[];
  errors: Record<string, string>;
}

const ProductPricesForm: React.FC<ProductPricesFormProps> = ({
  currencies,
  errors,
}) => {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  
  // Get prices from Redux store
  const prices = useSelector((state: RootState) => state.product.productForm.prices);
  
  // Local state for new price input
  const [newPrice, setNewPrice] = useState<PriceRequest>({
    price: 0,
    currency: 'USD',
    end_date: null
  });
  
  // Local state for multiple price dialog
  const [openPriceDialog, setOpenPriceDialog] = useState(false);
  const [multiplePrice, setMultiplePrice] = useState<MultiplePriceState>({
    items: [
      {
        price: 0,
        currency: 'USD',
        end_date: null
      }
    ]
  });

  // State to track if we're in edit mode for the single price
  const [isEditMode, setIsEditMode] = useState(prices.length === 0);

  // Check if a price entry is valid (has all required fields)
  const isPriceValid = (price: PriceRequest): boolean => {
    return !!(price.price > 0 && price.currency);
  };

  // Handle saving the current price
  const handleSavePrice = () => {
    if (!isPriceValid(newPrice)) {
      return; // Don't add incomplete price
    }
    
    // If we already have a price, remove it first (we're only allowing one price for simplicity)
    if (prices.length > 0) {
      dispatch(removePrice(0));
    }
    
    dispatch(addPrice({ ...newPrice }));
    setIsEditMode(false);
  };

  // Handle editing the current price
  const handleEditPrice = () => {
    if (prices.length > 0) {
      setNewPrice({ ...prices[0] });
      setIsEditMode(true);
    }
  };

  // Handle deleting the current price
  const handleDeletePrice = () => {
    if (prices.length > 0) {
      dispatch(removePrice(0));
      setNewPrice({
        price: 0,
        currency: 'USD',
        end_date: null
      });
      setIsEditMode(true);
    }
  };

  // Handle new price change
  const handleNewPriceChange = (field: keyof PriceRequest, value: string | number | null) => {
    const updatedPrice = { ...newPrice };
    
    if (field === 'end_date' && typeof value === 'string') {
      // If it's a date field and has a value, create a proper date string
      updatedPrice.end_date = value ? value : null;
    } else if (field === 'price' && typeof value === 'number') {
      updatedPrice.price = value;
    } else if (field === 'currency' && typeof value === 'string') {
      updatedPrice.currency = value;
    }
    
    setNewPrice(updatedPrice);
  };

  // Handle opening the multiple price dialog
  const handleAddMultiplePrice = () => {
    setMultiplePrice({
      items: [
        {
          price: 0,
          currency: 'USD',
          end_date: null
        }
      ]
    });
    setOpenPriceDialog(true);
  };

  // Handle closing the multiple price dialog
  const handleClosePriceDialog = () => {
    setOpenPriceDialog(false);
  };

  // Handle adding a new price item row in the dialog
  const handleAddPriceRow = () => {
    setMultiplePrice({
      items: [
        ...multiplePrice.items,
        {
          price: 0,
          currency: 'USD',
          end_date: null
        }
      ]
    });
  };

  // Handle removing a price item row from the dialog
  const handleRemovePriceRow = (index: number) => {
    const updatedItems = [...multiplePrice.items];
    updatedItems.splice(index, 1);
    setMultiplePrice({
      items: updatedItems
    });
  };

  // Handle changing a field in a price item
  const handlePriceItemChange = (index: number, field: keyof PriceRequest, value: string | number | null) => {
    const updatedItems = [...multiplePrice.items];
    
    if (field === 'end_date' && typeof value === 'string') {
      // If it's a date field and has a value, create a proper date string
      const newValue = value ? value : null;
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: newValue
      };
    } else {
      // For other fields, just set the value directly
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value
      };
    }
    
    setMultiplePrice({
      items: updatedItems
    });
  };

  // Handle saving multiple price items
  const handleSaveMultiplePrice = () => {
    // Filter out incomplete items
    const validItems = multiplePrice.items.filter(
      item => isPriceValid(item)
    );
    
    if (validItems.length === 0) {
      handleClosePriceDialog();
      return;
    }
    
    // Replace all existing prices with the new ones
    if (prices.length > 0) {
      prices.forEach(() => {
        dispatch(removePrice(0)); // Always remove the first one
      });
    }
    
    dispatch(addMultiplePrices(validItems));
    handleClosePriceDialog();
    setIsEditMode(false);
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          {t('prices')} <Typography component="span" variant="caption" color="text.secondary">({t('optional')})</Typography>
        </Typography>
        <Box>
          <Button
            startIcon={<AddIcon />}
            onClick={handleAddMultiplePrice}
            sx={{ borderRadius: '20px', mr: 1 }}
          >
            {t('addMultiplePrices')}
          </Button>
        </Box>
      </Box>
      {errors.prices && (
        <Typography color="error" variant="caption" sx={{ mb: 1, display: 'block' }}>
          {errors.prices}
        </Typography>
      )}
      
      {/* Show current price if it exists and we're not in edit mode */}
      {prices.length > 0 && !isEditMode && (
        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={3}>
                <Typography variant="subtitle2">{t('price')}</Typography>
                <Typography>{prices[0].price}</Typography>
              </Grid>
              <Grid item xs={3}>
                <Typography variant="subtitle2">{t('currency')}</Typography>
                <Typography>{prices[0].currency}</Typography>
              </Grid>
              <Grid item xs={3}>
                <Typography variant="subtitle2">{t('endDate')}</Typography>
                <Typography>{prices[0].end_date ? prices[0].end_date.split('T')[0] : '-'}</Typography>
              </Grid>
              <Grid item xs={3} sx={{ textAlign: 'right' }}>
                <IconButton 
                  size="small" 
                  color="primary"
                  onClick={handleEditPrice}
                  sx={{ mr: 1 }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton 
                  size="small" 
                  color="error"
                  onClick={handleDeletePrice}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
      
      {/* Show price form if we're in edit mode */}
      {isEditMode && (
        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={3}>
                <TextField
                  label={t('price')}
                  size="small"
                  fullWidth
                  type="number"
                  value={newPrice.price === 0 ? '' : newPrice.price}
                  onChange={(e) => handleNewPriceChange('price', parseFloat(e.target.value) || 0)}
                  placeholder={t('price')}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label={t('currency')}
                  select
                  size="small"
                  fullWidth
                  value={newPrice.currency}
                  onChange={(e) => handleNewPriceChange('currency', e.target.value)}
                >
                  {currencies.map((currency) => (
                    <MenuItem key={currency} value={currency}>
                      {currency}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label={t('endDate')}
                  size="small"
                  fullWidth
                  type="date"
                  value={newPrice.end_date ? newPrice.end_date.split('T')[0] : ''}
                  onChange={(e) => handleNewPriceChange('end_date', e.target.value || null)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={3} sx={{ textAlign: 'right' }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SaveIcon />}
                  onClick={handleSavePrice}
                  disabled={!isPriceValid(newPrice)}
                >
                  {t('save')}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
      
      {/* Multiple Price Dialog */}
      <Dialog 
        open={openPriceDialog} 
        onClose={handleClosePriceDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('addMultiplePrices')}</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('price')}</TableCell>
                  <TableCell>{t('currency')}</TableCell>
                  <TableCell>{t('endDate')}</TableCell>
                  <TableCell align="right">{t('actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {multiplePrice.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        value={item.price === 0 ? '' : item.price}
                        onChange={(e) => handlePriceItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                        placeholder={t('price')}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        value={item.currency}
                        onChange={(e) => handlePriceItemChange(index, 'currency', e.target.value)}
                      >
                        {currencies.map((currency) => (
                          <MenuItem key={currency} value={currency}>
                            {currency}
                          </MenuItem>
                        ))}
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        type="date"
                        value={item.end_date ? item.end_date.split('T')[0] : ''}
                        onChange={(e) => handlePriceItemChange(index, 'end_date', e.target.value || null)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleRemovePriceRow(index)}
                        disabled={multiplePrice.items.length === 1}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
            <Button
              startIcon={<AddIcon />}
              onClick={handleAddPriceRow}
              sx={{ borderRadius: '20px' }}
            >
              {t('addRow')}
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePriceDialog} color="inherit">
            {t('cancel')}
          </Button>
          <Button onClick={handleSaveMultiplePrice} color="primary" variant="contained">
            {t('save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductPricesForm; 