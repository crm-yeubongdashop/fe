import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  IconButton,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  AddPhotoAlternate as AddPhotoAlternateIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { 
  addProductImages, 
  setProductImageAsPrimary, 
  removeProductImage 
} from '../../../store/features/product';
import { RootState } from '../../../store';

interface ProductImage {
  file: File;
  preview: string;
  is_primary: boolean;
}

interface ProductImagesFormProps {
  errors: Record<string, string>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

const ProductImagesForm: React.FC<ProductImagesFormProps> = ({
  errors,
  fileInputRef,
}) => {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  const multipleFileInputRef = React.useRef<HTMLInputElement>(null);
  
  // Get images from Redux store
  const images = useSelector((state: RootState) => state.product.productForm.images);

  // Handle single image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages: ProductImage[] = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        is_primary: images.length === 0 // First image is primary by default
      }));
      
      dispatch(addProductImages(newImages));
    }
  };

  // Handle multiple image upload
  const handleMultipleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages: ProductImage[] = Array.from(e.target.files).map((file, index) => ({
        file,
        preview: URL.createObjectURL(file),
        is_primary: images.length === 0 && index === 0 // First image is primary by default only if no images exist
      }));
      
      dispatch(addProductImages(newImages));
    }
  };

  // Handle setting primary image
  const handleSetPrimaryImage = (index: number) => {
    dispatch(setProductImageAsPrimary(index));
  };

  // Handle deleting image
  const handleDeleteImage = (index: number) => {
    dispatch(removeProductImage(index));
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          {t('images')} <Typography component="span" variant="caption" color="text.secondary">({t('optional')})</Typography>
        </Typography>
        {errors.images && (
          <Typography color="error" variant="caption">
            {errors.images}
          </Typography>
        )}
      </Box>
      
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />
      
      <input
        type="file"
        accept="image/*"
        multiple
        ref={multipleFileInputRef}
        style={{ display: 'none' }}
        onChange={handleMultipleImageUpload}
      />
      
      <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<AddPhotoAlternateIcon />}
          onClick={() => fileInputRef.current?.click()}
        >
          {t('addSingleImage')}
        </Button>
        
        <Button
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={() => multipleFileInputRef.current?.click()}
        >
          {t('addMultipleImages')}
        </Button>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('uploadImagesInstructions')}
        </Typography>
      </Box>
      
      <Grid container spacing={2}>
        {images.map((image, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card>
              <CardMedia
                component="img"
                height="200"
                image={image.preview}
                alt={`Product image ${index + 1}`}
                sx={{ objectFit: 'contain', p: 2 }}
              />
              <CardContent sx={{ pt: 1, pb: 1 }}>
                {image.is_primary && (
                  <Typography variant="body2" color="primary">
                    {t('primaryImage')}
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary" noWrap>
                  {image.file.name}
                </Typography>
              </CardContent>
              <CardActions>
                {!image.is_primary && (
                  <Button 
                    size="small" 
                    onClick={() => handleSetPrimaryImage(index)}
                  >
                    {t('setAsPrimary')}
                  </Button>
                )}
                <IconButton 
                  size="small" 
                  color="error"
                  onClick={() => handleDeleteImage(index)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ProductImagesForm; 