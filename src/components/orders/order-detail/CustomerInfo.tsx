import React from 'react';
import {
  Box,
  Typography,
  TextField,
  Grid
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderDetail } from './types';

interface CustomerInfoProps {
  order: OrderDetail;
  onFieldChange: (field: keyof OrderDetail, value: string | number) => void;
}

const CustomerInfo: React.FC<CustomerInfoProps> = ({
  order,
  onFieldChange
}) => {
  const { t } = useLanguage();

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('customerInformation')}
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('customerName')}
            value={order.customer_name}
            onChange={(e) => onFieldChange('customer_name', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label={t('customerEmail')}
            value={order.customer_email}
            onChange={(e) => onFieldChange('customer_email', e.target.value)}
            size="small"
            margin="normal"
            type="email"
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label={t('customerPhone')}
            value={order.customer_phone}
            onChange={(e) => onFieldChange('customer_phone', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerInfo; 