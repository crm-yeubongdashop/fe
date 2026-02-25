import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Button,
  Divider,
  Breadcrumbs,
  Link,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/languageUtils';
import { useTheme } from '../contexts/themeUtils';
import useProduct from '../hooks/useProduct';
import {
  ProductDetailsForm,
  ProductImagesForm,
  ProductInventoryForm,
  ProductPricesForm
} from '../components/products/add-product';
import { 
  resetProductForm
} from '../store/features/product';
import { RootState } from '../store';

const AddProduct = () => {
  const { t } = useLanguage();
  const { mode } = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Get the product form state from Redux
  const productForm = useSelector((state: RootState) => state.product.productForm);
  
  // Get the createProduct hook
  const { useCreateProduct } = useProduct();
  const { createProduct, isLoading: isCreating } = useCreateProduct();
  
  // Validation and submission state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Available currencies
  const currencies = ['USD', 'EUR', 'GBP', 'VND'];
  
  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!productForm.name) newErrors.name = t('required');
    if (!productForm.sku) newErrors.sku = t('required');
    if (!productForm.category) newErrors.category = t('required');
    
    // Images, inventories, and prices are now optional
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      // Prepare the request data
      const formData = new FormData();
      
      // Add required fields
      formData.append('name', productForm.name);
      formData.append('sku', productForm.sku);
      formData.append('category', productForm.category);
      
      // Add optional description if provided
      if (productForm.description) {
        formData.append('description', productForm.description);
      }
      
      // Add images if any
      if (productForm.images.length > 0) {
        // Check if we need to use the multiple images endpoint
        if (productForm.images.length > 1) {
          console.log('Using multiple images upload approach');
          
          // Find the primary image index (0-based)
          const primaryIndex = productForm.images.findIndex(img => img.is_primary);
          
          // Append all images with the field name 'files'
          productForm.images.forEach(image => {
            formData.append('files', image.file);
          });
          
          // Add primary_index if a primary image is set
          if (primaryIndex >= 0) {
            formData.append('primary_index', primaryIndex.toString());
            console.log('Setting primary_index to:', primaryIndex);
          }
        } else {
          console.log('Using single image upload approach');
          
          // For single image, use the original approach
          const image = productForm.images[0];
          formData.append('images', image.file);
          formData.append(`images_primary[0]`, image.is_primary.toString());
        }
      }
      
      // Format inventories to match backend expectations - IMPORTANT: Use the exact format from the curl command
      if (productForm.inventories.length > 0) {
        // Make sure each inventory has the correct structure and is valid
        const formattedInventories = productForm.inventories
          .filter(inv => inv.size && inv.color && inv.quantity > 0 && inv.location)
          .map(inv => ({
            size: inv.size,
            color: inv.color,
            quantity: Number(inv.quantity),
            location: inv.location
          }));
        
        console.log('Formatted inventories:', formattedInventories);
        
        if (formattedInventories.length > 0) {
          // IMPORTANT: Format exactly like the curl command - as a direct JSON string
          // In the curl command: -F 'inventories=[{"size":"42","color":"Red","quantity":50,"location":"Warehouse A"}]'
          // The key difference is that we need to send the array as a string, not as a JSON object
          // Use the exact format from the curl command
          const inventoriesString = JSON.stringify(formattedInventories);
          formData.delete('inventories'); // Remove any existing entry
          formData.append('inventories', inventoriesString);
          
          console.log('Sending inventories as:', formData.get('inventories'));
        }
      }
      
      // Format prices to match backend expectations - IMPORTANT: Use the exact format from the curl command
      if (productForm.prices.length > 0) {
        // Make sure each price has the correct structure and is valid
        const formattedPrices = productForm.prices
          .filter(price => price.price > 0 && price.currency)
          .map(price => {
            const formattedPrice: {
              price: number;
              currency: string;
              end_date?: string;
            } = {
              price: Number(price.price),
              currency: price.currency
            };
            
            // Only include end_date if it exists and format it properly
            if (price.end_date) {
              // Convert to ISO string for proper date format
              const endDate = new Date(price.end_date);
              if (!isNaN(endDate.getTime())) {
                formattedPrice.end_date = endDate.toISOString();
              }
            }
            
            return formattedPrice;
          });
        
        console.log('Formatted prices:', formattedPrices);
        
        if (formattedPrices.length > 0) {
          // IMPORTANT: Format exactly like the curl command - as a direct JSON string
          // In the curl command: -F 'prices=[{"price":99.99,"currency":"USD","end_date":"2025-03-31T23:59:59Z"}]'
          // The key difference is that we need to send the array as a string, not as a JSON object
          // Use the exact format from the curl command
          const pricesString = JSON.stringify(formattedPrices);
          formData.delete('prices'); // Remove any existing entry
          formData.append('prices', pricesString);
          
          console.log('Sending prices as:', formData.get('prices'));
        }
      }
      
      // Debug: Log all form data entries
      console.log('Form data entries:');
      for (const pair of formData.entries()) {
        console.log(pair[0], typeof pair[1], pair[1]);
      }
      
      // Additional debugging to check the exact format of the data
      console.log('Raw inventories data:', productForm.inventories);
      console.log('Raw prices data:', productForm.prices);
      
      // Pass the FormData to createProduct
      const result = await createProduct(formData);
      
      if (result.success) {
        console.log('Product created successfully:', result.data);
        setSubmitSuccess(true);
        
        // Reset the product form in Redux
        dispatch(resetProductForm());
        
        // Redirect to products page after successful submission
        setTimeout(() => {
          navigate('/products');
        }, 2000);
      } else {
        console.error('Error creating product:', result.error);
        setSubmitError(result.error || 'An error occurred while creating the product. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting product:', error);
      setSubmitError('An error occurred while submitting the product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('addProduct')}
          </Typography>
          <Breadcrumbs aria-label="breadcrumb">
            <Link color="inherit" href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>
              {t('dashboard')}
            </Link>
            <Link color="inherit" href="/products" onClick={(e) => { e.preventDefault(); navigate('/products'); }}>
              {t('products')}
            </Link>
            <Typography color="text.primary">{t('addProduct')}</Typography>
          </Breadcrumbs>
        </Box>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/products')}
        >
          {t('back')}
        </Button>
      </Box>

      <Paper 
        elevation={mode === 'dark' ? 2 : 1} 
        sx={{ p: 3, mb: 3 }}
      >
        <form onSubmit={handleSubmit}>
          {/* Product Details Section */}
          <ProductDetailsForm
            errors={errors}
          />
          
          <Divider sx={{ my: 3 }} />
          
          {/* Product Images Section */}
          <ProductImagesForm
            errors={errors}
            fileInputRef={fileInputRef}
          />
          
          <Divider sx={{ my: 3 }} />
          
          {/* Product Inventory Section */}
          <ProductInventoryForm
            errors={errors}
          />
          
          <Divider sx={{ my: 3 }} />
          
          {/* Product Prices Section */}
          <ProductPricesForm
            currencies={currencies}
            errors={errors}
          />
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              disabled={isSubmitting || isCreating}
            >
              {isSubmitting || isCreating ? t('saving') : t('saveProduct')}
            </Button>
          </Box>
        </form>
      </Paper>
      
      {/* Success Snackbar */}
      <Snackbar
        open={submitSuccess}
        autoHideDuration={6000}
        onClose={() => setSubmitSuccess(false)}
      >
        <Alert onClose={() => setSubmitSuccess(false)} severity="success" sx={{ width: '100%' }}>
          {t('productCreatedSuccessfully')}
        </Alert>
      </Snackbar>
      
      {/* Error Snackbar */}
      <Snackbar
        open={!!submitError}
        autoHideDuration={6000}
        onClose={() => setSubmitError(null)}
      >
        <Alert onClose={() => setSubmitError(null)} severity="error" sx={{ width: '100%' }}>
          {submitError}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AddProduct; 