import React from 'react';
import { Grid, TextField, Typography } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { CustomerFormProps } from './types';

const CustomerForm: React.FC<CustomerFormProps> = ({ formData, handleChange }) => {
  const { t } = useLanguage();

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          {t('customerInformation')}
        </Typography>
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('customerName')}
          name="customer_name"
          value={formData.customer_name}
          onChange={(e) => handleChange('customer_name', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={t('customerEmail')}
          name="customer_email"
          type="email"
          value={formData.customer_email}
          onChange={(e) => handleChange('customer_email', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={t('customerPhone')}
          name="customer_phone"
          value={formData.customer_phone}
          onChange={(e) => handleChange('customer_phone', e.target.value)}
          required
        />
      </Grid>
      
      <Grid item xs={12}>
        <TextField
          fullWidth
          label={t('notes')}
          name="notes"
          multiline
          rows={3}
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
        />
      </Grid>
    </Grid>
  );
};

export default CustomerForm; 