import {
  Grid,
  Box,
  TablePagination
} from '@mui/material';
import { useLanguage } from '../../contexts/languageUtils';
import ProductGridItem from './ProductGridItem';
import { PriceWithOptionalStartDate } from '../../hooks/useProduct';
import { ProductImage } from '../../utils/imageUtils';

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

interface ProductGridProps {
  products: Product[];
  total: number;
  page: number;
  rowsPerPage: number;
  getCurrentPrice: (prices: PriceWithOptionalStartDate[]) => PriceWithOptionalStartDate;
  getTotalInventory: (inventories: { quantity: number }[]) => number;
  onChangePage: (event: unknown, newPage: number) => void;
  onChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRowClick: (productId: string) => void;
  onEdit: (productId: string, event: React.MouseEvent) => void;
  onDelete: (productId: string, event: React.MouseEvent) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  total,
  page,
  rowsPerPage,
  getCurrentPrice,
  getTotalInventory,
  onChangePage,
  onChangeRowsPerPage,
  onRowClick,
  onEdit,
  onDelete
}) => {
  const { t } = useLanguage();

  return (
    <>
      <Grid container spacing={3}>
        {products.map((product) => {
          const currentPrice = getCurrentPrice(product.prices);
          const totalInventory = getTotalInventory(product.inventories);
          
          return (
            <ProductGridItem
              key={product.id}
              product={product}
              currentPrice={currentPrice}
              totalInventory={totalInventory}
              onRowClick={onRowClick}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          );
        })}
      </Grid>
      
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <TablePagination
          rowsPerPageOptions={[8, 12, 24, 36]}
          component="div"
          count={total || 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={onChangePage}
          onRowsPerPageChange={onChangeRowsPerPage}
          labelRowsPerPage={t("rowsPerPage")}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t("of")} ${count}`}
        />
      </Box>
    </>
  );
};

export default ProductGrid; 