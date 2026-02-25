import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  Grid
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useLanguage } from '../contexts/languageUtils';
import { 
  useGetProductByIdQuery,
  useDeleteInventoryMutation,
  useDeletePriceMutation,
  useDeleteProductImageMutation,
  useDeleteProductMutation,
  useUploadProductImageMutation,
  useUploadMultipleProductImagesMutation,
  useSetPrimaryImageMutation,
  useUpdateProductMutation,
  useCreateInventoryMutation,
  useCreateMultipleInventoriesMutation,
  useUpdateInventoryMutation,
  useCreatePriceMutation,
  useUpdatePriceMutation
} from '../store/features/product';
import { getCurrentPrice } from '../utils/getCurrentPrice';
import { getTotalInventory } from '../utils/getTotalInventory';
import { 
  ProductOverview, 
  ProductTabs,
  Product,
  ProductInventory,
  ProductPrice,
  ProductImage,
  MultipleInventoryState,
  MultiplePriceState
} from '../components/products/product-detail';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  // Product data state
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Editable product fields
  const [editableProduct, setEditableProduct] = useState({
    name: '',
    sku: ''
  });
  
  // Debug log
  console.log('Product ID from URL:', id);
  
  // Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteItemDialogOpen, setDeleteItemDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'inventory' | 'price' | 'image', id: string, index?: number } | null>(null);
  
  // Inventory and price states
  const [inventoryState, setInventoryState] = useState<MultipleInventoryState>({
    items: [],
    hasChanges: false
  });
  
  const [priceState, setPriceState] = useState<MultiplePriceState>({
    items: [],
    hasChanges: false
  });
  
  // RTK Query mutations
  const [deleteInventory, { isLoading: isDeleteInventoryLoading }] = useDeleteInventoryMutation();
  const [deletePrice, { isLoading: isDeletePriceLoading }] = useDeletePriceMutation();
  const [deleteProductImage, { isLoading: isDeleteImageLoading }] = useDeleteProductImageMutation();
  const [deleteProduct, { isLoading: isDeleteProductLoading }] = useDeleteProductMutation();
  const [uploadProductImage, { isLoading: isUploadImageLoading }] = useUploadProductImageMutation();
  const [uploadMultipleProductImages, { isLoading: isUploadMultipleImagesLoading }] = useUploadMultipleProductImagesMutation();
  const [setPrimaryImage, { isLoading: isSetPrimaryImageLoading }] = useSetPrimaryImageMutation();
  
  // Save mutations
  const [updateProduct, { isLoading: isUpdateProductLoading }] = useUpdateProductMutation();
  const [createInventory, { isLoading: isCreateInventoryLoading }] = useCreateInventoryMutation();
  const [createMultipleInventories, { isLoading: isCreateMultipleInventoriesLoading }] = useCreateMultipleInventoriesMutation();
  const [updateInventory, { isLoading: isUpdateInventoryLoading }] = useUpdateInventoryMutation();
  const [createPrice, { isLoading: isCreatePriceLoading }] = useCreatePriceMutation();
  const [updatePrice, { isLoading: isUpdatePriceLoading }] = useUpdatePriceMutation();
  
  // Fetch product data using RTK Query
  const { 
    data: productData, 
    isLoading, 
    isError,
    error: queryError
  } = useGetProductByIdQuery(id || '', {
    skip: !id,
    refetchOnMountOrArgChange: true
  });
  
  // Debug logs
  useEffect(() => {
    console.log('Product data loading:', isLoading);
    console.log('Product data error:', isError);
    console.log('Product data error details:', queryError);
    console.log('Product data:', productData);
  }, [isLoading, isError, queryError, productData]);
  
  // Initialize product data
  useEffect(() => {
    if (productData && !isLoading) {
      try {
        console.log('Mapping product data:', productData);
        // Convert API response to our component's Product type
        const mappedProduct: Product = {
          id: productData.id,
          name: productData.name,
          description: productData.description,
          sku: productData.sku,
          category: productData.category,
          image_url: productData.image_url,
          created_at: productData.created_at,
          updated_at: productData.updated_at,
          // Map inventories with required fields
          inventories: (productData.inventories || []).map(inv => ({
            id: inv.id,
            product_id: id || '',
            size: inv.size || '',
            color: inv.color || '',
            quantity: inv.quantity,
            location: inv.location || '',
            created_at: productData.created_at,
            updated_at: productData.updated_at
          } as ProductInventory)),
          // Map prices with required fields
          prices: (productData.prices || []).map(price => ({
            id: price.id,
            product_id: id || '',
            price: price.price,
            currency: price.currency,
            start_date: new Date().toISOString(),
            end_date: price.end_date || null,
            created_at: productData.created_at,
            updated_at: productData.updated_at
          } as ProductPrice)),
          // Map images with required fields
          images: (productData.images || []).map(img => ({
            id: img.id,
            product_id: id || '',
            url: img.url,
            filename: img.filename,
            is_primary: img.is_primary,
            sort_order: img.sort_order,
            created_at: productData.created_at,
            updated_at: productData.updated_at
          } as ProductImage))
        };
        
        setProduct(mappedProduct);
        
        // Initialize editable product fields
        setEditableProduct({
          name: mappedProduct.name,
          sku: mappedProduct.sku
        });
        
        // Initialize inventory state
        setInventoryState({
          items: mappedProduct.inventories,
          hasChanges: false
        });
        
        // Initialize price state
        setPriceState({
          items: mappedProduct.prices,
          hasChanges: false
        });
        
        setLoading(false);
      } catch (error) {
        console.error('Error mapping product data:', error);
        setError(t('errorLoadingProduct'));
        setLoading(false);
      }
    }
  }, [productData, isLoading, t, id]);
  
  // Handle error state
  useEffect(() => {
    if (isError) {
      console.error('Error fetching product:', queryError);
      setError(t('errorLoadingProduct'));
      setLoading(false);
    }
  }, [isError, queryError, t]);
  
  // Handle product field changes
  const handleProductChange = (field: string, value: string) => {
    setEditableProduct(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // Handle inventory changes
  const handleInventoryChange = (index: number, field: string, value: string | number) => {
    const updatedItems = [...inventoryState.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };
    
    setInventoryState({
      items: updatedItems,
      hasChanges: true
    });
  };
  
  // Handle adding new inventory
  const handleAddInventory = () => {
    const newInventory: ProductInventory = {
      id: `temp-${Date.now()}`,
      product_id: id || '',
      location: '',
      size: '',
      color: '',
      quantity: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    setInventoryState({
      items: [...inventoryState.items, newInventory],
      hasChanges: true
    });
  };
  
  // Handle removing inventory
  const handleRemoveInventory = (index: number) => {
    const inventoryItem = inventoryState.items[index];
    
    // If it's a temporary ID (not saved to the database yet), just remove it from state
    if (inventoryItem.id.startsWith('temp-')) {
      const updatedItems = [...inventoryState.items];
      updatedItems.splice(index, 1);
      
      setInventoryState({
        items: updatedItems,
        hasChanges: true
      });
    } else {
      // For existing items, show confirmation dialog
      setItemToDelete({
        type: 'inventory',
        id: inventoryItem.id,
        index
      });
      setDeleteItemDialogOpen(true);
    }
  };
  
  // Handle price changes
  const handlePriceChange = (index: number, field: string, value: string | number) => {
    const updatedItems = [...priceState.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };
    
    setPriceState({
      items: updatedItems,
      hasChanges: true
    });
  };
  
  // Handle adding new price
  const handleAddPrice = () => {
    const newPrice: ProductPrice = {
        id: `temp-${Date.now()}`,
      product_id: id || '',
      price: 0,
      currency: 'USD',
      start_date: new Date().toISOString(),
      end_date: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
    setPriceState({
      items: [...priceState.items, newPrice],
      hasChanges: true
    });
  };
  
  // Handle removing price
  const handleRemovePrice = (index: number) => {
    const priceItem = priceState.items[index];
    
    // If it's a temporary ID (not saved to the database yet), just remove it from state
    if (priceItem.id.startsWith('temp-')) {
      const updatedItems = [...priceState.items];
      updatedItems.splice(index, 1);
      
      setPriceState({
        items: updatedItems,
        hasChanges: true
      });
    } else {
      // For existing items, show confirmation dialog
      setItemToDelete({
        type: 'price',
        id: priceItem.id,
        index
      });
      setDeleteItemDialogOpen(true);
    }
  };
  
  // Handle image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || !event.target.files[0] || !product || !id) return;
    
    const file = event.target.files[0];
    setSaving(true);
    setError(null); // Clear any previous errors
    
    try {
      console.log('Uploading image:', file.name);
      
      // Use the uploadProductImage mutation to upload the image
      const result = await uploadProductImage({
        productId: id,
        image: file
      }).unwrap();
      
      console.log('Upload result:', result);
      
      // If the upload was successful, update the product state with the new image
      if (result && result.data) {
        // Adapt the API response to match the component's expected type
        const newImage: ProductImage = {
          ...result.data,
          product_id: id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      
        setProduct({
          ...product,
          images: [...(product.images || []), newImage]
        });
        
        setSuccessMessage(t('imageUploaded'));
      } else {
        console.error('Invalid response format:', result);
        setError(t('errorUploadingImage'));
      }
    } catch (uploadError) {
      console.error('Error uploading image:', uploadError);
      setError(t('errorUploadingImage'));
    } finally {
      setSaving(false);
      // Reset the file input
      if (event.target) {
        event.target.value = '';
      }
    }
  };
  
  // Handle multiple image upload
  const handleMultipleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0 || !product || !id) return;
    
    const files = Array.from(event.target.files);
    setSaving(true);
    setError(null); // Clear any previous errors
    
    try {
      console.log(`Uploading ${files.length} images`);
      
      // Use the uploadMultipleProductImages mutation
      const result = await uploadMultipleProductImages({
        productId: id,
        images: files,
        primaryIndex: product.images && product.images.length === 0 ? 0 : -1 // Set first image as primary only if no images exist
      }).unwrap();
      
      console.log('Multiple upload result:', result);
      
      // If the upload was successful, update the product state with the new images
      if (result && result.data && result.data.images) {
        // Adapt the API response to match the component's expected type
        const newImages: ProductImage[] = result.data.images.map(img => ({
          ...img,
          product_id: id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));
      
        setProduct({
          ...product,
          images: [...(product.images || []), ...newImages]
        });
        
        setSuccessMessage(t('multipleImagesUploaded'));
      } else {
        console.error('Invalid response format:', result);
        setError(t('errorUploadingImages'));
      }
    } catch (uploadError) {
      console.error('Error uploading multiple images:', uploadError);
      setError(t('errorUploadingImages'));
    } finally {
      setSaving(false);
      // Reset the file input
      if (event.target) {
        event.target.value = '';
      }
    }
  };
  
  // Handle removing image
  const handleRemoveImage = (imageId: string) => {
    if (product) {
      // If it's a temporary ID (not saved to the database yet), just remove it from state
      if (imageId.startsWith('temp-')) {
        const updatedImages = product.images?.filter(img => img.id !== imageId) || [];
        
      setProduct({
        ...product,
          images: updatedImages
        });
      } else {
        // For existing items, show confirmation dialog
        setItemToDelete({
          type: 'image',
          id: imageId
        });
        setDeleteItemDialogOpen(true);
      }
    }
  };
  
  // Handle setting primary image
  const handleSetPrimaryImage = async (imageId: string) => {
    if (!product || !id) return;
    
    setSaving(true);
    
    try {
      // Use the setPrimaryImage mutation to set the primary image
      await setPrimaryImage({
        productId: id,
        imageId: imageId
      }).unwrap();
      
      // Update the product state to reflect the change
      const updatedImages = product.images?.map(img => ({
        ...img,
        is_primary: img.id === imageId
      })) || [];
      
      setProduct({
        ...product,
        images: updatedImages
      });
      
      setSuccessMessage(t('primaryImageSet'));
    } catch (setPrimaryError) {
      console.error('Error setting primary image:', setPrimaryError);
      setError(t('errorSettingPrimaryImage'));
    } finally {
      setSaving(false);
    }
  };
  
  // Check if product details have changed
  const hasProductDetailsChanged = () => {
    if (!product) return false;
    
    return (
      editableProduct.name !== product.name ||
      editableProduct.sku !== product.sku
    );
  };
  
  // Handle save product
  const handleSaveProduct = async () => {
    if (!product || !id) return;
    
    setSaving(true);
    setError(null);
    
    try {
      const saveOperations = [];
      
      // 1. Update product details if changed
      if (hasProductDetailsChanged()) {
        const updateProductOperation = updateProduct({
          id,
          product: {
            name: editableProduct.name,
            sku: editableProduct.sku
          }
        }).unwrap();
        
        saveOperations.push(updateProductOperation);
      }
      
      // 2. Handle inventory changes
      if (inventoryState.hasChanges) {
        // Separate inventories into new and existing
        const newInventories = inventoryState.items.filter(item => item.id.startsWith('temp-'));
        const existingInventories = inventoryState.items.filter(item => !item.id.startsWith('temp-'));
        
        // Create new inventories (batch if multiple, individual if single)
        if (newInventories.length > 0) {
          if (newInventories.length === 1) {
            // Create single inventory
            const newInventory = newInventories[0];
            const createInventoryOperation = createInventory({
              productId: id,
              inventory: {
                size: newInventory.size || '',
                color: newInventory.color || '',
                quantity: newInventory.quantity,
                location: newInventory.location || ''
              }
            }).unwrap();
            
            saveOperations.push(createInventoryOperation);
          } else {
            // Create multiple inventories
            const createMultipleInventoriesOperation = createMultipleInventories({
              productId: id,
              inventories: newInventories.map(inv => ({
                size: inv.size || '',
                color: inv.color || '',
                quantity: inv.quantity,
                location: inv.location || ''
              }))
            }).unwrap();
            
            saveOperations.push(createMultipleInventoriesOperation);
          }
        }
        
        // Update existing inventories
        for (const inventory of existingInventories) {
          const updateInventoryOperation = updateInventory({
            inventoryId: inventory.id,
            inventory: {
              size: inventory.size || '',
              color: inventory.color || '',
              quantity: inventory.quantity,
              location: inventory.location || ''
            }
          }).unwrap();
          
          saveOperations.push(updateInventoryOperation);
        }
      }
      
      // 3. Handle price changes
      if (priceState.hasChanges) {
        // Separate prices into new and existing
        const newPrices = priceState.items.filter(item => item.id.startsWith('temp-'));
        const existingPrices = priceState.items.filter(item => !item.id.startsWith('temp-'));
        
        // Create new prices
        for (const price of newPrices) {
          const createPriceOperation = createPrice({
            productId: id,
            price: {
              price: price.price,
              currency: price.currency,
              end_date: price.end_date !== null ? price.end_date : undefined
            }
          }).unwrap();
          
          saveOperations.push(createPriceOperation);
        }
        
        // Update existing prices
        for (const price of existingPrices) {
          const updatePriceOperation = updatePrice({
            priceId: price.id,
            price: {
              price: price.price,
              currency: price.currency,
              end_date: price.end_date !== null ? price.end_date : undefined
            }
          }).unwrap();
          
          saveOperations.push(updatePriceOperation);
        }
      }
      
      // Execute all save operations
      if (saveOperations.length > 0) {
        await Promise.all(saveOperations);
        
        // Update product state with new values
        if (hasProductDetailsChanged()) {
          setProduct(prevProduct => {
            if (!prevProduct) return null;
            return {
              ...prevProduct,
              name: editableProduct.name,
              sku: editableProduct.sku
            };
          });
        }
        
        // Reset change flags
        setInventoryState({
          ...inventoryState,
          hasChanges: false
        });
        
        setPriceState({
          ...priceState,
          hasChanges: false
        });
        
        setSuccessMessage(t('productSaved'));
      } else {
        setSuccessMessage(t('noChangesToSave'));
      }
    } catch (saveError) {
      console.error('Error saving product:', saveError);
      setError(t('errorSavingProduct'));
    } finally {
      setSaving(false);
    }
  };
  
  // Handle confirming item deletion
  const handleConfirmItemDelete = async () => {
    if (!itemToDelete) return;
    
    setSaving(true);
    setDeleteItemDialogOpen(false);
    
    try {
      switch (itemToDelete.type) {
        case 'inventory':
          await deleteInventory(itemToDelete.id).unwrap();
          if (itemToDelete.index !== undefined) {
            const updatedItems = [...inventoryState.items];
            updatedItems.splice(itemToDelete.index, 1);
            
            setInventoryState({
              items: updatedItems,
              hasChanges: true
            });
          }
          setSuccessMessage(t('inventoryDeleted'));
          break;
          
        case 'price':
          await deletePrice(itemToDelete.id).unwrap();
          if (itemToDelete.index !== undefined) {
            const updatedItems = [...priceState.items];
            updatedItems.splice(itemToDelete.index, 1);
            
            setPriceState({
              items: updatedItems,
              hasChanges: true
            });
          }
          setSuccessMessage(t('priceDeleted'));
          break;
          
        case 'image':
          // Pass both productId and imageId as required by the mutation
          await deleteProductImage({
            productId: id || '',
            imageId: itemToDelete.id
          }).unwrap();
          
          if (product) {
            const updatedImages = product.images?.filter(img => img.id !== itemToDelete.id) || [];
    
    setProduct({
      ...product,
              images: updatedImages
            });
          }
          setSuccessMessage(t('imageDeleted'));
          break;
      }
    } catch (deleteError) {
      console.error('Error deleting item:', deleteError);
      setError(t('errorDeletingItem'));
    } finally {
      setSaving(false);
      setItemToDelete(null);
    }
  };
  
  // Handle canceling item deletion
  const handleCancelItemDelete = () => {
    setDeleteItemDialogOpen(false);
    setItemToDelete(null);
  };
  
  // Handle delete product
  const handleDeleteProduct = async () => {
    setSaving(true);
    setDeleteDialogOpen(false);
    
    try {
      await deleteProduct(id || '').unwrap();
      setSuccessMessage(t('productDeleted'));
      
      // Navigate back to products list after successful deletion
      navigate('/products');
    } catch (deleteError) {
      console.error('Error deleting product:', deleteError);
      setError(t('errorDeletingProduct'));
      setSaving(false);
    }
  };
  
  // Handle close error
  const handleCloseError = () => {
    setError(null);
  };
  
  // Handle close success message
  const handleCloseSuccess = () => {
    setSuccessMessage(null);
  };
  
  if (isLoading || loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!product) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{t('productNotFound')}</Alert>
      </Box>
    );
  }

  // Check if any save operations are in progress
  const isSaving = saving || 
    isUpdateProductLoading || 
    isCreateInventoryLoading || 
    isCreateMultipleInventoriesLoading || 
    isUpdateInventoryLoading || 
    isCreatePriceLoading || 
    isUpdatePriceLoading ||
    isUploadImageLoading ||
    isSetPrimaryImageLoading ||
    isUploadMultipleImagesLoading;
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Back button */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/products')}
          variant="outlined"
        >
          {t('backToProducts')}
        </Button>
      </Box>

      {/* Editable product fields */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
          <TextField
            label={t('productName')}
            value={editableProduct.name}
            onChange={(e) => handleProductChange('name', e.target.value)}
            fullWidth
            margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
          <TextField
            label={t('productSKU')}
            value={editableProduct.sku}
            onChange={(e) => handleProductChange('sku', e.target.value)}
            fullWidth
            margin="normal"
          />
                </Grid>
              </Grid>
      
      {/* Product overview */}
      <ProductOverview 
        product={{
          ...product,
          name: editableProduct.name,
          sku: editableProduct.sku
        }}
        getCurrentPrice={getCurrentPrice}
        getTotalInventory={getTotalInventory}
      />
      
      {/* Product tabs */}
      <ProductTabs 
        product={product}
        inventoryState={inventoryState}
        priceState={priceState}
        handleInventoryChange={handleInventoryChange}
        handlePriceChange={handlePriceChange}
        handleAddInventory={handleAddInventory}
        handleRemoveInventory={handleRemoveInventory}
        handleAddPrice={handleAddPrice}
        handleRemovePrice={handleRemovePrice}
        handleImageUpload={handleImageUpload}
        handleMultipleImageUpload={handleMultipleImageUpload}
        handleRemoveImage={handleRemoveImage}
        handleSetPrimaryImage={handleSetPrimaryImage}
        isLoading={isSaving}
      />
      
      {/* Save button */}
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between' }}>
              <Button
          variant="contained"
          color="error"
          onClick={() => setDeleteDialogOpen(true)}
          disabled={isSaving}
        >
          {t('deleteProduct')}
              </Button>
        
              <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={handleSaveProduct}
          disabled={isSaving}
        >
          {isSaving ? t('saving') : t('saveProduct')}
          {isSaving && <CircularProgress size={24} sx={{ ml: 1 }} />}
              </Button>
            </Box>
      
      {/* Delete confirmation dialog */}
          <Dialog 
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>{t('confirmDelete')}</DialogTitle>
            <DialogContent>
          <DialogContentText>
            {t('deleteProductConfirmation')}
          </DialogContentText>
            </DialogContent>
            <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="primary">
                {t('cancel')}
              </Button>
              <Button
            onClick={handleDeleteProduct} 
                          color="error"
            disabled={isDeleteProductLoading}
          >
            {isDeleteProductLoading ? (
              <CircularProgress size={24} />
            ) : (
              t('delete')
            )}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete item confirmation dialog */}
          <Dialog 
        open={deleteItemDialogOpen}
        onClose={handleCancelItemDelete}
      >
        <DialogTitle>{t('confirmDelete')}</DialogTitle>
            <DialogContent>
          <DialogContentText>
            {itemToDelete?.type === 'inventory' && t('deleteInventoryConfirmation')}
            {itemToDelete?.type === 'price' && t('deletePriceConfirmation')}
            {itemToDelete?.type === 'image' && t('deleteImageConfirmation')}
          </DialogContentText>
            </DialogContent>
            <DialogActions>
          <Button onClick={handleCancelItemDelete} color="primary">
                {t('cancel')}
              </Button>
          <Button 
            onClick={handleConfirmItemDelete} 
            color="error"
            disabled={isDeleteInventoryLoading || isDeletePriceLoading || isDeleteImageLoading}
          >
            {(isDeleteInventoryLoading || isDeletePriceLoading || isDeleteImageLoading) ? (
              <CircularProgress size={24} />
            ) : (
              t('delete')
            )}
              </Button>
            </DialogActions>
          </Dialog>
      
      {/* Error snackbar */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseError}>
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      {/* Success snackbar */}
      <Snackbar open={!!successMessage} autoHideDuration={6000} onClose={handleCloseSuccess}>
        <Alert onClose={handleCloseSuccess} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProductDetail; 