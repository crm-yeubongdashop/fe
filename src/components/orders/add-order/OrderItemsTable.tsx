import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Typography,
  Box,
  Avatar,
  Stack
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderItemsTableProps } from './types';

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({
  items,
  handleItemQuantityChange,
  handleDeleteItem
}) => {
  const { t } = useLanguage();

  // Handle quantity change with validation
  const handleQuantityChange = (itemId: string, value: string) => {
    const quantity = parseInt(value, 10);
    if (!isNaN(quantity) && quantity > 0) {
      handleItemQuantityChange(itemId, quantity);
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        {t('orderItems')}
      </Typography>
      
      {items.length === 0 ? (
        <Typography variant="body1" color="text.secondary" sx={{ my: 2 }}>
          {t('noItemsAdded')}
        </Typography>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('product')}</TableCell>
                <TableCell>{t('size')}</TableCell>
                <TableCell>{t('color')}</TableCell>
                <TableCell align="right">{t('price')}</TableCell>
                <TableCell align="right">{t('quantity')}</TableCell>
                <TableCell align="right">{t('subtotal')}</TableCell>
                <TableCell align="center">{t('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar
                        src={item.product_image}
                        alt={item.product_name}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                      />
                      <Typography variant="body2">
                        {item.product_name}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>{item.size}</TableCell>
                  <TableCell>{item.color}</TableCell>
                  <TableCell align="right">${item.price.toFixed(2)}</TableCell>
                  <TableCell align="right" sx={{ width: '100px' }}>
                    <TextField
                      type="number"
                      size="small"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                      inputProps={{ min: 1, style: { textAlign: 'right' } }}
                      sx={{ width: '70px' }}
                    />
                  </TableCell>
                  <TableCell align="right">${item.subtotal.toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteItem(item.id)}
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
    </Box>
  );
};

export default OrderItemsTable; 