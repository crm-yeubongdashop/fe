import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Box,
  Typography
} from '@mui/material';
import { 
  ArrowUpward as ArrowUpwardIcon, 
  ArrowDownward as ArrowDownwardIcon 
} from '@mui/icons-material';
import { useLanguage } from '../../contexts/languageUtils';
import { useTheme } from '../../contexts/themeUtils';
import ProductListItem from './ProductListItem';
import { PriceWithOptionalStartDate } from '../../hooks/useProduct';

interface ProductImage {
  id: string;
  url: string;
  is_primary: boolean;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  image_url?: string;
  images?: ProductImage[];
  inventories: Array<{
    id: string;
    size: string;
    color: string;
    quantity: number;
  }>;
  prices: PriceWithOptionalStartDate[];
}

interface ProductListProps {
  products: Product[];
  total: number;
  page: number;
  rowsPerPage: number;
  expandedRow: string | null;
  getCurrentPrice: (prices: PriceWithOptionalStartDate[]) => PriceWithOptionalStartDate;
  getTotalInventory: (inventories: { quantity: number }[]) => number;
  onChangePage: (event: unknown, newPage: number) => void;
  onChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleExpand: (productId: string) => void;
  onEdit: (productId: string, event: React.MouseEvent) => void;
  onDelete: (productId: string, event: React.MouseEvent) => void;
  onUpdateProduct: (productId: string, field: string, value: string | number) => void;
  onUpdateInventory: (inventoryId: string, field: string, value: string | number) => void;
  onUpdatePrice: (priceId: string, field: string, value: string | number) => void;
  onSort?: (column: string) => void;
  sortColumn?: string | null;
  sortDirection?: 'asc' | 'desc';
}

const ProductList: React.FC<ProductListProps> = ({
  products,
  total,
  page,
  rowsPerPage,
  expandedRow,
  getCurrentPrice,
  getTotalInventory,
  onChangePage,
  onChangeRowsPerPage,
  onToggleExpand,
  onEdit,
  onDelete,
  onUpdateProduct,
  onUpdateInventory,
  onUpdatePrice,
  onSort,
  sortColumn,
  sortDirection
}) => {
  const { t } = useLanguage();
  const { mode } = useTheme();

  return (
    <Paper 
      sx={{ 
        width: '100%', 
        overflow: 'hidden',
        bgcolor: mode === 'dark' ? 'background.paper' : 'background.default'
      }}
    >
      <TableContainer>
        <Table size="medium">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" />
              <TableCell>{t("productName")}</TableCell>
              <TableCell>{t("productSKU")}</TableCell>
              <TableCell 
                onClick={() => onSort && onSort('category')}
                sx={{ 
                  cursor: onSort ? 'pointer' : 'default',
                  '&:hover': onSort ? { bgcolor: 'rgba(0, 0, 0, 0.04)' } : {}
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography component="span">{t("productCategory")}</Typography>
                  {sortColumn === 'category' && (
                    sortDirection === 'asc' 
                      ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5 }} /> 
                      : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />
                  )}
                </Box>
              </TableCell>
              <TableCell 
                onClick={() => onSort && onSort('price')}
                sx={{ 
                  cursor: onSort ? 'pointer' : 'default',
                  '&:hover': onSort ? { bgcolor: 'rgba(0, 0, 0, 0.04)' } : {}
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography component="span">{t("productPrice")}</Typography>
                  {sortColumn === 'price' && (
                    sortDirection === 'asc' 
                      ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5 }} /> 
                      : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />
                  )}
                </Box>
              </TableCell>
              <TableCell 
                onClick={() => onSort && onSort('stock')}
                sx={{ 
                  cursor: onSort ? 'pointer' : 'default',
                  '&:hover': onSort ? { bgcolor: 'rgba(0, 0, 0, 0.04)' } : {}
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography component="span">{t("productStock")}</Typography>
                  {sortColumn === 'stock' && (
                    sortDirection === 'asc' 
                      ? <ArrowUpwardIcon fontSize="small" sx={{ ml: 0.5 }} /> 
                      : <ArrowDownwardIcon fontSize="small" sx={{ ml: 0.5 }} />
                  )}
                </Box>
              </TableCell>
              <TableCell align="right">{t("actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => {
              const currentPrice = getCurrentPrice(product.prices);
              const totalInventory = getTotalInventory(product.inventories);
              const isExpanded = expandedRow === product.id;
              
              return (
                <ProductListItem
                  key={product.id}
                  product={product}
                  currentPrice={currentPrice}
                  totalInventory={totalInventory}
                  expanded={isExpanded}
                  onToggleExpand={onToggleExpand}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onUpdateProduct={onUpdateProduct}
                  onUpdateInventory={onUpdateInventory}
                  onUpdatePrice={onUpdatePrice}
                />
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={total || 0}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onChangePage}
        onRowsPerPageChange={onChangeRowsPerPage}
        labelRowsPerPage={t("rowsPerPage")}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t("of")} ${count}`}
      />
    </Paper>
  );
};

export default ProductList; 