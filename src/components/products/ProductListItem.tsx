import {
  TableRow,
  TableCell,
  Box,
  Avatar,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Collapse,
  Grid
} from '@mui/material';
import {
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon
} from '@mui/icons-material';
import { useLanguage } from '../../contexts/languageUtils';
import EditableCell from './EditableCell';
import ProductInventoryTable from './ProductInventoryTable';
import { PriceWithOptionalStartDate } from '../../hooks/useProduct';
import { getPrimaryImageUrl } from '../../utils/imageUtils';

interface ProductImage {
  id: string;
  url: string;
  is_primary: boolean;
}

interface Product {
  id: string;
  name?: string;
  sku?: string;
  category?: string;
  description?: string;
  image_url?: string;
  images?: ProductImage[];
  inventories?: Array<{
    id: string;
    size?: string;
    color?: string;
    quantity?: number;
  }>;
  prices?: PriceWithOptionalStartDate[];
}

interface ProductListItemProps {
  product: Product;
  currentPrice: PriceWithOptionalStartDate;
  totalInventory: number;
  expanded: boolean;
  onToggleExpand: (productId: string) => void;
  onEdit: (productId: string, event: React.MouseEvent) => void;
  onDelete: (productId: string, event: React.MouseEvent) => void;
  onUpdateProduct: (productId: string, field: string, value: string | number) => void;
  onUpdateInventory: (inventoryId: string, field: string, value: string | number) => void;
  onUpdatePrice: (priceId: string, field: string, value: string | number) => void;
}

const ProductListItem: React.FC<ProductListItemProps> = ({
  product,
  currentPrice,
  totalInventory,
  expanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onUpdateProduct,
  onUpdateInventory,
  onUpdatePrice
}) => {
  const { t } = useLanguage();
  
  return (
    <>
      <TableRow 
        hover
        key={product.id}
        onClick={() => onToggleExpand(product.id)}
        sx={{ cursor: 'pointer' }}
      >
        <TableCell padding="checkbox">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(product.id);
            }}
          >
            {expanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {getPrimaryImageUrl(product.images, product.image_url) ? (
              <Avatar 
                src={getPrimaryImageUrl(product.images, product.image_url)} 
                variant="rounded" 
                sx={{ width: 40, height: 40, mr: 2 }}
              />
            ) : (
              <Avatar 
                variant="rounded" 
                sx={{ width: 40, height: 40, mr: 2 }}
              >
                <ImageIcon />
              </Avatar>
            )}
            <EditableCell
              value={product.name || ''}
              onSave={(value) => onUpdateProduct(product.id, 'name', value)}
            />
          </Box>
        </TableCell>
        <TableCell>
          <EditableCell
            value={product.sku || ''}
            onSave={(value) => onUpdateProduct(product.id, 'sku', value)}
          />
        </TableCell>
        <TableCell>
          <Chip 
            label={
              <EditableCell
                value={product.category || ''}
                onSave={(value) => onUpdateProduct(product.id, 'category', value)}
              />
            }
            size="small" 
            color="primary" 
            variant="outlined"
            onClick={(e) => e.stopPropagation()}
          />
        </TableCell>
        <TableCell>
          {currentPrice.price > 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <EditableCell
                value={currentPrice.price}
                type="number"
                onSave={(value) => {
                  console.log('Updating price in ProductListItem:', {
                    priceId: currentPrice.id,
                    currentValue: currentPrice.price,
                    newValue: value
                  });
                  onUpdatePrice(currentPrice.id || '', 'price', value);
                }}
              />
              <Typography variant="body2" sx={{ ml: 1 }}>
                {currentPrice.currency}
              </Typography>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {t("noPrice")}
            </Typography>
          )}
        </TableCell>
        <TableCell>
          <Chip 
            label={totalInventory} 
            size="small" 
            color={totalInventory > 0 ? 'success' : 'error'}
          />
        </TableCell>
        <TableCell align="right">
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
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
          </Box>
        </TableCell>
      </TableRow>
      
      {/* Expanded row with additional details */}
      <TableRow>
        <TableCell 
          style={{ paddingBottom: 0, paddingTop: 0 }} 
          colSpan={7}
        >
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ py: 2, px: 3 }}>
              <Typography variant="subtitle2" gutterBottom component="div">
                {t("description")}
              </Typography>
              <Box sx={{ mb: 2 }}>
                <EditableCell
                  value={product.description || ''}
                  onSave={(value) => onUpdateProduct(product.id, 'description', value)}
                />
              </Box>
              
              <Grid container spacing={3}>
                {/* Inventory summary */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    {t("inventory")}
                  </Typography>
                  <ProductInventoryTable 
                    inventories={product.inventories}
                    onUpdateInventory={onUpdateInventory}
                  />
                </Grid>
              </Grid>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export default ProductListItem; 