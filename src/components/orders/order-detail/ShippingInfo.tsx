import React from 'react';
import {
  Box,
  Typography,
  TextField,
  Grid
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrderDetail } from './types';

interface ShippingInfoProps {
  order: OrderDetail;
  onFieldChange: (field: keyof OrderDetail, value: string | number) => void;
}

const ShippingInfo: React.FC<ShippingInfoProps> = ({
  order,
  onFieldChange
}) => {
  const { t } = useLanguage();

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('shippingInformation')}
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('shippingAddress')}
            value={order.shipping_address}
            onChange={(e) => onFieldChange('shipping_address', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('address')}
            value={order.address}
            onChange={(e) => onFieldChange('address', e.target.value)}
            size="small"
            margin="normal"
            multiline
            rows={2}
            placeholder={t('addressPlaceholder')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label={t('ward')}
            value={order.shipping_ward}
            onChange={(e) => onFieldChange('shipping_ward', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label={t('district')}
            value={order.shipping_district}
            onChange={(e) => onFieldChange('shipping_district', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label={t('city')}
            value={order.shipping_city}
            onChange={(e) => onFieldChange('shipping_city', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label={t('country')}
            value={order.shipping_country}
            onChange={(e) => onFieldChange('shipping_country', e.target.value)}
            size="small"
            margin="normal"
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            label={t('notes')}
            value={order.notes}
            onChange={(e) => onFieldChange('notes', e.target.value)}
            size="small"
            margin="normal"
            multiline
            rows={2}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ShippingInfo; 