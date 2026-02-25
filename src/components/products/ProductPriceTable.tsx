import {
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Typography
} from '@mui/material';
import { useLanguage } from '../../contexts/languageUtils';
import EditableCell from './EditableCell';
import { PriceWithOptionalStartDate } from '../../hooks/useProduct';

interface ProductPriceTableProps {
  prices: PriceWithOptionalStartDate[] | undefined | null;
  currentPriceId: string;
  onUpdatePrice: (priceId: string, field: string, value: string | number) => void;
}

const ProductPriceTable: React.FC<ProductPriceTableProps> = ({
  prices,
  currentPriceId,
  onUpdatePrice
}) => {
  const { t } = useLanguage();

  // Check if prices is undefined, null, or empty
  if (!prices || !Array.isArray(prices) || prices.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t("noPrices")}
      </Typography>
    );
  }

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("price")}</TableCell>
            <TableCell>{t("currency")}</TableCell>
            <TableCell>{t("startDate")}</TableCell>
            <TableCell>{t("endDate")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {prices.map((price) => {
            const startDate = price.start_date || price.created_at || '';
            const isCurrentPrice = price.id === currentPriceId;
            
            return (
              <TableRow 
                key={price.id}
                sx={{
                  bgcolor: isCurrentPrice ? 'action.selected' : 'inherit'
                }}
              >
                <TableCell>
                  <EditableCell
                    value={price.price}
                    type="number"
                    onSave={(value) => onUpdatePrice(price.id || '', 'price', value)}
                  />
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={price.currency}
                    onSave={(value) => onUpdatePrice(price.id || '', 'currency', value)}
                  />
                </TableCell>
                <TableCell>
                  {formatDate(startDate)}
                </TableCell>
                <TableCell>
                  <EditableCell
                    value={price.end_date || null}
                    type="date"
                    onSave={(value) => onUpdatePrice(price.id || '', 'end_date', value)}
                    formatDisplay={(value) => formatDate(value as string)}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProductPriceTable; 