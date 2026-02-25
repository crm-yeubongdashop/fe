import React from 'react';
import {
  Box,
  Button,
  Grid,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Typography,
  Chip
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useLanguage } from '../../../contexts/languageUtils';
import { ProductImage } from './types';
import { formatImageUrl } from '../../../utils/imageUtils';

interface ImagesTabProps {
  images: ProductImage[];
  handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleMultipleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: (imageId: string) => void;
  handleSetPrimaryImage: (imageId: string) => void;
  isLoading: boolean;
}

const ImagesTab: React.FC<ImagesTabProps> = ({
  images,
  handleImageUpload,
  handleMultipleImageUpload,
  handleRemoveImage,
  handleSetPrimaryImage,
  isLoading
}) => {
  const { t } = useLanguage();
  const singleFileInputRef = React.useRef<HTMLInputElement>(null);
  const multipleFileInputRef = React.useRef<HTMLInputElement>(null);

  const triggerSingleFileInput = () => {
    if (singleFileInputRef.current) {
      singleFileInputRef.current.click();
    }
  };

  const triggerMultipleFileInput = () => {
    if (multipleFileInputRef.current) {
      multipleFileInputRef.current.click();
    }
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          {t('manageImages')}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<AddPhotoAlternateIcon />}
            onClick={triggerSingleFileInput}
            disabled={isLoading}
            size="small"
          >
            {t('uploadSingleImage')}
          </Button>
          
          <Button
            variant="contained"
            startIcon={<CloudUploadIcon />}
            onClick={triggerMultipleFileInput}
            disabled={isLoading}
            size="small"
          >
            {t('uploadMultipleImages')}
          </Button>
        </Box>
        
        {/* Single image file input */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
          ref={singleFileInputRef}
          disabled={isLoading}
        />
        
        {/* Multiple image file input */}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleMultipleImageUpload}
          style={{ display: 'none' }}
          ref={multipleFileInputRef}
          disabled={isLoading}
        />
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {t('uploadImagesInstructions')}
        </Typography>
      </Box>
      
      {images.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="text.secondary">
            {t('noImagesUploaded')}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {images.map((image) => (
            <Grid item xs={12} sm={6} md={4} key={image.id}>
              <Card>
                <CardMedia
                  component="img"
                  height="200"
                  image={formatImageUrl(image.url)}
                  alt={`Product image ${image.id}`}
                  sx={{ objectFit: 'contain', bgcolor: 'background.default' }}
                />
                <CardActions sx={{ justifyContent: 'space-between' }}>
                  <Box>
                    {image.is_primary && (
                      <Chip 
                        size="small" 
                        color="primary" 
                        label={t('primaryImage')} 
                        icon={<StarIcon />} 
                      />
                    )}
                  </Box>
                  <Box>
                    {!image.is_primary && (
                      <IconButton 
                        onClick={() => handleSetPrimaryImage(image.id)}
                        disabled={isLoading}
                        color="primary"
                        size="small"
                        title={t('setPrimary')}
                      >
                        <StarBorderIcon />
                      </IconButton>
                    )}
                    <IconButton 
                      onClick={() => handleRemoveImage(image.id)}
                      disabled={isLoading}
                      color="error"
                      size="small"
                      title={t('removeImage')}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ImagesTab; 