import React from 'react';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderDetail, OrderStatus } from './types';

interface OrderSummaryProps {
  order: OrderDetail;
  onStatusChange: (status: OrderStatus) => void;
  formatDate: (dateString: string) => string;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  order,
  onStatusChange,
  formatDate
}) => {
  const { t } = useLanguage();

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('orderDetails')}
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('orderId')}
        </Typography>
        <Typography variant="body1">
          {order.id}
        </Typography>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('status')}
        </Typography>
        <FormControl fullWidth size="small" sx={{ mt: 1 }}>
          <InputLabel id="status-label">{t('status')}</InputLabel>
          <Select
            labelId="status-label"
            value={order.status}
            label={t('status')}
            onChange={(e: SelectChangeEvent<string>) => onStatusChange(e.target.value as OrderStatus)}
          >
            <MenuItem value="shipment_requested">{t('shipmentRequested')}</MenuItem>
            <MenuItem value="packed">{t('packed')}</MenuItem>
            <MenuItem value="picked">{t('picked')}</MenuItem>
            <MenuItem value="delivering">{t('delivering')}</MenuItem>
            <MenuItem value="delivered">{t('delivered')}</MenuItem>
            <MenuItem value="return_processing">{t('returnProcessing')}</MenuItem>
            <MenuItem value="returned">{t('returned')}</MenuItem>
            <MenuItem value="canceled">{t('canceled')}</MenuItem>
          </Select>
        </FormControl>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('createdAt')}
        </Typography>
        <Typography variant="body1">
          {formatDate(order.created_at)}
        </Typography>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('createdBy')}
        </Typography>
        <Typography variant="body1">
          {order.created_by_name || order.created_by}
        </Typography>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('paymentMethod')}
        </Typography>
        <Typography variant="body1">
          {order.payment_method}
        </Typography>
      </Box>
    </Box>
  );
};

export default OrderSummary; 