import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip
} from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { useTheme } from '../../../contexts/themeUtils';
import { formatImageUrl } from '../../../utils/imageUtils';
import { Product, ProductPrice, ProductInventory } from './types';

interface ProductOverviewProps {
  product: Product;
  getCurrentPrice: (prices: ProductPrice[]) => string;
  getTotalInventory: (inventories: ProductInventory[]) => number;
}

const ProductOverview: React.FC<ProductOverviewProps> = ({
  product,
  getCurrentPrice,
  getTotalInventory
}) => {
  const { t } = useLanguage();
  const { mode } = useTheme();
  const totalInventory = getTotalInventory(product.inventories);

  // Get the image URL with proper formatting
  const getProductImage = () => {
    if (product.images && product.images.length > 0) {
      const primaryImage = product.images.find(img => img.is_primary);
      if (primaryImage) {
        return formatImageUrl(primaryImage.url);
      }
      return formatImageUrl(product.images[0].url);
    }
    return formatImageUrl(product.image_url) || 'https://via.placeholder.com/200';
  };

  return (
    <Paper 
      sx={{ 
        mb: 3, 
        overflow: 'hidden',
        bgcolor: mode === 'dark' ? 'background.paper' : 'background.default'
      }}
    >
      <Grid container>
        <Grid item xs={12} md={4}>
          <Box sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img 
              src={getProductImage()} 
              alt={product.name} 
              style={{ 
                maxWidth: '100%', 
                maxHeight: '300px', 
                objectFit: 'contain' 
              }} 
            />
          </Box>
        </Grid>
        <Grid item xs={12} md={8}>
          <Box sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="body1" paragraph>
              {product.description}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  {t('productSKU')}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {product.sku}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  {t('productCategory')}
                </Typography>
                <Chip 
                  label={product.category}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  {t('productPrice')}
                </Typography>
                <Typography variant="h6" gutterBottom>
                  {getCurrentPrice(product.prices)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  {t('productStock')}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ mr: 1 }}>
                    {totalInventory}
                  </Typography>
                  <Chip 
                    label={totalInventory > 10 ? t('inStock') : t('lowStock')}
                    size="small"
                    color={totalInventory > 10 ? 'success' : 'warning'}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default ProductOverview; 