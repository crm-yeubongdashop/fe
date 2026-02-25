import React from 'react';
import {
  Box,
  Typography,
  TextField,
  Divider,
  Grid
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderDetail } from './types';

interface OrderTotalsProps {
  order: OrderDetail;
  onDiscountChange: (amount: number) => void;
  onDiscountReasonChange: (reason: string) => void;
}

const OrderTotals: React.FC<OrderTotalsProps> = ({
  order,
  onDiscountChange,
  onDiscountReasonChange
}) => {
  const { t } = useLanguage();

  return (
    <Box sx={{ mt: 3 }}>
      <Divider sx={{ mb: 2 }} />
      
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {t('discount')}
            </Typography>
            <TextField
              type="number"
              value={order.discount_amount}
              onChange={(e) => onDiscountChange(parseFloat(e.target.value) || 0)}
              size="small"
              fullWidth
              InputProps={{
                startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>$</Typography>,
              }}
            />
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {t('discountReason')}
            </Typography>
            <TextField
              value={order.discount_reason || ''}
              onChange={(e) => onDiscountReasonChange(e.target.value)}
              size="small"
              fullWidth
              placeholder={t('enterDiscountReason')}
            />
          </Box>
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'flex-end',
            gap: 1
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: 300 }}>
              <Typography variant="body1">{t('subtotal')}:</Typography>
              <Typography variant="body1">${order.total.toFixed(2)}</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: 300 }}>
              <Typography variant="body1">{t('discount')}:</Typography>
              <Typography variant="body1" color="error">-${order.discount_amount.toFixed(2)}</Typography>
            </Box>
            
            <Divider sx={{ width: '100%', maxWidth: 300, my: 1 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: 300 }}>
              <Typography variant="h6">{t('total')}:</Typography>
              <Typography variant="h6">${order.final_total.toFixed(2)}</Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OrderTotals; 