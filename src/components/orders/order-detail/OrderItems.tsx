import React from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Button,
  Popover,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Inventory as InventoryIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderDetail, OrderItemResponse, InventoryItem } from './types';

interface OrderItemsProps {
  order: OrderDetail;
  inventoryItems: InventoryItem[];
  inventorySearchQuery: string;
  inventoryAnchorEl: HTMLElement | null;
  onItemQuantityChange: (itemId: string, quantity: number) => void;
  onDeleteItem: (itemId: string) => void;
  onInventoryClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onInventoryClose: () => void;
  onInventorySearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAddInventoryItem: (inventoryItem: InventoryItem) => void;
}

const OrderItems: React.FC<OrderItemsProps> = ({
  order,
  inventoryItems,
  inventorySearchQuery,
  inventoryAnchorEl,
  onItemQuantityChange,
  onDeleteItem,
  onInventoryClick,
  onInventoryClose,
  onInventorySearch,
  onAddInventoryItem
}) => {
  const { t } = useLanguage();

  // Filter inventory items based on search query
  const filteredInventoryItems = inventoryItems.filter(item => {
    const searchLower = inventorySearchQuery.toLowerCase();
    return (
      item.product_name.toLowerCase().includes(searchLower) ||
      item.size.toLowerCase().includes(searchLower) ||
      item.color.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          {t('orderItems')}
        </Typography>
        
        {/* Inventory Button */}
        <Button
          variant="outlined"
          startIcon={<InventoryIcon />}
          onClick={onInventoryClick}
          size="small"
        >
          {t('addItem')}
        </Button>
      </Box>
      
      {/* Inventory Dropdown */}
      <Popover
        open={Boolean(inventoryAnchorEl)}
        anchorEl={inventoryAnchorEl}
        onClose={onInventoryClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { width: 320, maxHeight: 400 }
        }}
      >
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder={t('searchInventory')}
            value={inventorySearchQuery}
            onChange={onInventorySearch}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          
          <List sx={{ maxHeight: 300, overflow: 'auto' }}>
            {filteredInventoryItems.length > 0 ? (
              filteredInventoryItems.map((item) => (
                <ListItem key={item.id} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      onAddInventoryItem(item);
                      onInventoryClose();
                    }}
                  >
                    <ListItemText 
                      primary={item.product_name}
                      secondary={`${item.size} / ${item.color} - ${item.price} USD (${t('inStock')}: ${item.quantity})`}
                    />
                  </ListItemButton>
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText primary={t('noItemsFound')} />
              </ListItem>
            )}
          </List>
        </Box>
      </Popover>
      
      {/* Order Items Table */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('product')}</TableCell>
              <TableCell>{t('size')}</TableCell>
              <TableCell>{t('color')}</TableCell>
              <TableCell align="right">{t('price')}</TableCell>
              <TableCell align="right">{t('quantity')}</TableCell>
              <TableCell align="right">{t('subtotal')}</TableCell>
              <TableCell align="right">{t('actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.length > 0 ? (
              order.items.map((item: OrderItemResponse) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product_name}</TableCell>
                  <TableCell>{item.size}</TableCell>
                  <TableCell>{item.color}</TableCell>
                  <TableCell align="right">{item.price} {item.currency}</TableCell>
                  <TableCell align="right">
                    <TextField
                      type="number"
                      value={item.quantity}
                      onChange={(e) => onItemQuantityChange(item.id, parseInt(e.target.value) || 0)}
                      size="small"
                      inputProps={{ min: 1, style: { textAlign: 'right' } }}
                      sx={{ width: 60 }}
                    />
                  </TableCell>
                  <TableCell align="right">{item.subtotal} {item.currency}</TableCell>
                  <TableCell align="right">
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => onDeleteItem(item.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  {t('noItemsInOrder')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default OrderItems; 