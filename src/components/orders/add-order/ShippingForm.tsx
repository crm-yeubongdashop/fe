import React from 'react';
import { Grid, TextField, Typography, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { ShippingFormProps } from './types';

const ShippingForm: React.FC<ShippingFormProps> = ({ formData, handleChange }) => {
  const { t } = useLanguage();

  // Payment method options
  const paymentMethods = [
    { value: 'credit_card', label: t('creditCard') },
    { value: 'cash', label: t('cash') },
    { value: 'bank_transfer', label: t('bankTransfer') },
  ];

  // Set default country to Vietnam when the form loads
  React.useEffect(() => {
    if (!formData.shipping_country) {
      handleChange('shipping_country', 'Vietnam');
    }
  }, []);

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          {t('shippingInformation')}
        </Typography>
      </Grid>
      
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={t('shippingAddress')}
          name="shipping_address"
          value={formData.shipping_address}
          onChange={(e) => handleChange('shipping_address', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('ward')}
          name="shipping_ward"
          value={formData.shipping_ward}
          onChange={(e) => handleChange('shipping_ward', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('district')}
          name="shipping_district"
          value={formData.shipping_district}
          onChange={(e) => handleChange('shipping_district', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('city')}
          name="shipping_city"
          value={formData.shipping_city}
          onChange={(e) => handleChange('shipping_city', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('country')}
          name="shipping_country"
          value={formData.shipping_country || 'Vietnam'}
          onChange={(e) => handleChange('shipping_country', e.target.value)}
          required
          defaultValue="Vietnam"
        />
      </Grid>
      
      <Grid item xs={12}>
        <FormControl fullWidth required>
          <InputLabel id="payment-method-label">{t('paymentMethod')}</InputLabel>
          <Select
            labelId="payment-method-label"
            id="payment-method"
            value={formData.payment_method}
            label={t('paymentMethod')}
            onChange={(e) => handleChange('payment_method', e.target.value)}
          >
            {paymentMethods.map((method) => (
              <MenuItem key={method.value} value={method.value}>
                {method.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );
};

export default ShippingForm; 