import React, { useEffect, useState } from 'react';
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
  Chip,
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
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { 
  addInventory, 
  addMultipleInventories, 
  removeInventory 
} from '../../../store/features/product';
import { RootState } from '../../../store';

interface InventoryRequest {
  size: string;
  color: string;
  quantity: number;
  location: string;
}

interface MultipleInventoryState {
  items: InventoryRequest[];
}

interface ProductInventoryFormProps {
  errors: Record<string, string>;
}

const ProductInventoryForm: React.FC<ProductInventoryFormProps> = ({
  errors,
}) => {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  
  // Get inventories from Redux store
  const inventories = useSelector((state: RootState) => state.product.productForm.inventories);

  useEffect(() => {
    console.log('Inventories:', inventories);
  }, [inventories])
  
  // Local state for new inventory input
  const [newInventory, setNewInventory] = useState<InventoryRequest>({
    size: '',
    color: '',
    quantity: 0,
    location: ''
  });
  
  // Local state for multiple inventory dialog
  const [openInventoryDialog, setOpenInventoryDialog] = useState(false);
  const [multipleInventory, setMultipleInventory] = useState<MultipleInventoryState>({
    items: [
      {
        size: '',
        color: '',
        quantity: 0,
        location: ''
      }
    ]
  });

  // Check if an inventory entry is valid (has all required fields)
  const isInventoryValid = (inventory: InventoryRequest): boolean => {
    return !!(inventory.size && inventory.color && inventory.quantity > 0 && inventory.location);
  };

  // Handle adding inventory
  const handleAddInventory = () => {
    if (!isInventoryValid(newInventory)) {
      return; // Don't add incomplete inventory
    }
    
    dispatch(addInventory({ ...newInventory }));
    
    // Reset new inventory form
    setNewInventory({
      size: '',
      color: '',
      quantity: 0,
      location: ''
    });
  };

  // Handle new inventory change
  const handleNewInventoryChange = (field: keyof InventoryRequest, value: string | number) => {
    const updatedInventory = {
      ...newInventory,
      [field]: value
    };
    
    setNewInventory(updatedInventory);
  };

  // Handle deleting inventory
  const handleDeleteInventory = (index: number) => {
    dispatch(removeInventory(index));
  };

  // Handle opening the multiple inventory dialog
  const handleAddMultipleInventory = () => {
    setMultipleInventory({
      items: [
        {
          size: '',
          color: '',
          quantity: 0,
          location: ''
        }
      ]
    });
    setOpenInventoryDialog(true);
  };

  // Handle closing the multiple inventory dialog
  const handleCloseInventoryDialog = () => {
    setOpenInventoryDialog(false);
  };

  // Handle adding a new inventory item row in the dialog
  const handleAddInventoryRow = () => {
    setMultipleInventory({
      items: [
        ...multipleInventory.items,
        {
          size: '',
          color: '',
          quantity: 0,
          location: ''
        }
      ]
    });
  };

  // Handle removing an inventory item row from the dialog
  const handleRemoveInventoryRow = (index: number) => {
    const updatedItems = [...multipleInventory.items];
    updatedItems.splice(index, 1);
    setMultipleInventory({
      items: updatedItems
    });
  };

  // Handle changing a field in an inventory item
  const handleInventoryItemChange = (index: number, field: keyof InventoryRequest, value: string | number) => {
    const updatedItems = [...multipleInventory.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };
    setMultipleInventory({
      items: updatedItems
    });
  };

  // Handle saving multiple inventory items
  const handleSaveMultipleInventory = () => {
    // Filter out incomplete items
    const validItems = multipleInventory.items.filter(
      item => isInventoryValid(item)
    );
    
    if (validItems.length === 0) {
      handleCloseInventoryDialog();
      return;
    }
    
    dispatch(addMultipleInventories(validItems));
    handleCloseInventoryDialog();
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          {t('inventory')} <Typography component="span" variant="caption" color="text.secondary">({t('optional')})</Typography>
        </Typography>
        <Box>
          <Button
            startIcon={<AddIcon />}
            onClick={handleAddMultipleInventory}
            sx={{ borderRadius: '20px', mr: 1 }}
          >
            {t('addMultipleInventory')}
          </Button>
        </Box>
      </Box>
      {errors.inventories && (
        <Typography color="error" variant="caption" sx={{ mb: 1, display: 'block' }}>
          {errors.inventories}
        </Typography>
      )}
      
      {/* Inventory Table */}
      {inventories.length > 0 && (
        <TableContainer sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('size')}</TableCell>
                <TableCell>{t('color')}</TableCell>
                <TableCell>{t('quantity')}</TableCell>
                <TableCell>{t('location')}</TableCell>
                <TableCell align="right">{t('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inventories.map((inventory, index) => (
                <TableRow key={index}>
                  <TableCell>{inventory.size}</TableCell>
                  <TableCell>{inventory.color}</TableCell>
                  <TableCell>
                    <Chip 
                      label={inventory.quantity}
                      size="small"
                      color={inventory.quantity > 5 ? 'success' : 'warning'}
                    />
                  </TableCell>
                  <TableCell>{inventory.location}</TableCell>
                  <TableCell align="right">
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => handleDeleteInventory(index)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      
      {/* Add New Inventory Form */}
      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle2" gutterBottom>
            {t('addNewInventory')}
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={2.5}>
              <TextField
                label={t('size')}
                size="small"
                fullWidth
                value={newInventory.size}
                onChange={(e) => handleNewInventoryChange('size', e.target.value)}
                placeholder={t('size')}
              />
            </Grid>
            <Grid item xs={12} sm={2.5}>
              <TextField
                label={t('color')}
                size="small"
                fullWidth
                value={newInventory.color}
                onChange={(e) => handleNewInventoryChange('color', e.target.value)}
                placeholder={t('color')}
              />
            </Grid>
            <Grid item xs={12} sm={2.5}>
              <TextField
                label={t('quantity')}
                size="small"
                fullWidth
                type="number"
                value={newInventory.quantity === 0 ? '' : newInventory.quantity}
                onChange={(e) => handleNewInventoryChange('quantity', parseInt(e.target.value) || 0)}
                placeholder={t('quantity')}
              />
            </Grid>
            <Grid item xs={12} sm={2.5}>
              <TextField
                label={t('location')}
                size="small"
                fullWidth
                value={newInventory.location}
                onChange={(e) => handleNewInventoryChange('location', e.target.value)}
                placeholder={t('location')}
              />
            </Grid>
            <Grid item xs={12} sm={2} sx={{ textAlign: 'right' }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                onClick={handleAddInventory}
                disabled={!isInventoryValid(newInventory)}
                fullWidth
              >
                {t('add')}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Multiple Inventory Dialog */}
      <Dialog 
        open={openInventoryDialog} 
        onClose={handleCloseInventoryDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('addMultipleInventory')}</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('size')}</TableCell>
                  <TableCell>{t('color')}</TableCell>
                  <TableCell>{t('quantity')}</TableCell>
                  <TableCell>{t('location')}</TableCell>
                  <TableCell align="right">{t('actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {multipleInventory.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.size}
                        onChange={(e) => handleInventoryItemChange(index, 'size', e.target.value)}
                        placeholder={t('size')}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.color}
                        onChange={(e) => handleInventoryItemChange(index, 'color', e.target.value)}
                        placeholder={t('color')}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        value={item.quantity === 0 ? '' : item.quantity}
                        onChange={(e) => handleInventoryItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                        placeholder={t('quantity')}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        value={item.location}
                        onChange={(e) => handleInventoryItemChange(index, 'location', e.target.value)}
                        placeholder={t('location')}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleRemoveInventoryRow(index)}
                        disabled={multipleInventory.items.length === 1}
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
              onClick={handleAddInventoryRow}
              sx={{ borderRadius: '20px' }}
            >
              {t('addRow')}
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseInventoryDialog} color="inherit">
            {t('cancel')}
          </Button>
          <Button onClick={handleSaveMultipleInventory} color="primary" variant="contained">
            {t('save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductInventoryForm; 