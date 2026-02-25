import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Grid,
  TextField,
  Typography,
  Box,
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { 
  updateProductName, 
  updateProductDescription, 
  updateProductSku, 
  updateProductCategory 
} from '../../../store/features/product';
import { RootState } from '../../../store';

interface ProductDetailsFormProps {
  errors: Record<string, string>;
}

const ProductDetailsForm: React.FC<ProductDetailsFormProps> = ({
  errors,
}) => {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  
  // Get product form state from Redux
  const { name, sku, category, description } = useSelector(
    (state: RootState) => state.product.productForm
  );

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Dispatch the appropriate action based on the field name
    switch (name) {
      case 'name':
        dispatch(updateProductName(value));
        break;
      case 'description':
        dispatch(updateProductDescription(value));
        break;
      case 'sku':
        dispatch(updateProductSku(value));
        break;
      case 'category':
        dispatch(updateProductCategory(value));
        break;
      default:
        break;
    }
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('productDetails')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          * {t('requiredFields')}
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <TextField
            label={`${t('productName')} *`}
            name="name"
            value={name}
            onChange={handleChange}
            fullWidth
            required
            error={!!errors.name}
            helperText={errors.name}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label={`${t('productSKU')} *`}
            name="sku"
            value={sku}
            onChange={handleChange}
            fullWidth
            required
            error={!!errors.sku}
            helperText={errors.sku}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label={`${t('productCategory')} *`}
            name="category"
            value={category || "football shoes"}
            onChange={handleChange}
            fullWidth
            required
            error={!!errors.category}
            helperText={errors.category}
            placeholder="football shoes"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label={t('description')}
            name="description"
            value={description}
            onChange={handleChange}
            multiline
            rows={4}
            fullWidth
          />
        </Grid>
      </Grid>
    </>
  );
};

export default ProductDetailsForm; 