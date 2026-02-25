import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useLanguage } from '../../contexts/languageUtils';
import { PriceWithOptionalStartDate } from '../../hooks/useProduct';
import { formatImageUrl } from '../../utils/imageUtils';

interface ProductImage {
  id: string;
  url: string;
  is_primary: boolean;
}

interface ProductGridItemProps {
  product: {
    id: string;
    name: string;
    sku: string;
    category: string;
    description: string;
    image_url?: string;
    images?: ProductImage[];
  };
  currentPrice: PriceWithOptionalStartDate;
  totalInventory: number;
  onRowClick: (productId: string) => void;
  onEdit: (productId: string, event: React.MouseEvent) => void;
  onDelete: (productId: string, event: React.MouseEvent) => void;
}

const ProductGridItem: React.FC<ProductGridItemProps> = ({
  product,
  currentPrice,
  totalInventory,
  onRowClick,
  onEdit,
  onDelete
}) => {
  const { t } = useLanguage();

  // Get the image URL
  const getImageUrl = (): string => {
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
    <Grid item xs={12} sm={6} md={4} lg={3}>
      <Card 
        sx={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          cursor: 'pointer',
          transition: 'transform 0.2s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 4
          }
        }}
        onClick={() => onRowClick(product.id)}
      >
        <CardMedia
          component="img"
          height="200"
          image={getImageUrl()}
          alt={product.name}
        />
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography gutterBottom variant="h6" component="div" noWrap>
            {product.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            mb: 1
          }}>
            {product.description}
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Chip 
              label={product.category} 
              size="small" 
              color="primary" 
              variant="outlined"
            />
            <Typography variant="body2" color="text.secondary">
              {product.sku}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" color="primary">
              {currentPrice.price > 0 ? (
                `${currentPrice.price} ${currentPrice.currency}`
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t("noPrice")}
                </Typography>
              )}
            </Typography>
            <Chip 
              label={`${t("stock")}: ${totalInventory}`} 
              size="small" 
              color={totalInventory > 0 ? 'success' : 'error'}
            />
          </Box>
        </CardContent>
        <CardActions sx={{ justifyContent: 'flex-end' }}>
          <Tooltip title={t("edit")}>
            <IconButton 
              size="small" 
              onClick={(e) => onEdit(product.id, e)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={t("delete")}>
            <IconButton 
              size="small" 
              color="error"
              onClick={(e) => onDelete(product.id, e)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </CardActions>
      </Card>
    </Grid>
  );
};

export default ProductGridItem; 