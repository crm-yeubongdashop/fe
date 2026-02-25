import React from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useLanguage } from '../../../contexts/languageUtils';
import { ProductPrice } from './types';
import { formatDate } from '../../../utils/formatDate';

interface PricesTabProps {
  priceItems: ProductPrice[];
  handlePriceChange: (index: number, field: string, value: string | number) => void;
  handleAddPrice: () => void;
  handleRemovePrice: (index: number) => void;
  isLoading: boolean;
}

const PricesTab: React.FC<PricesTabProps> = ({
  priceItems,
  handlePriceChange,
  handleAddPrice,
  handleRemovePrice,
  isLoading
}) => {
  const { t } = useLanguage();

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        {t('managePrices')}
      </Typography>
      
      <TableContainer component={Paper} sx={{ mb: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('price')}</TableCell>
              <TableCell>{t('currency')}</TableCell>
              <TableCell>{t('startDate')}</TableCell>
              <TableCell>{t('endDate')}</TableCell>
              <TableCell>{t('actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {priceItems.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('price')}
                    type="number"
                    value={item.price}
                    onChange={(e) => handlePriceChange(index, 'price', parseFloat(e.target.value) || 0)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    InputProps={{ inputProps: { min: 0, step: 0.01 } }}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('currency')}
                    value={item.currency}
                    onChange={(e) => handlePriceChange(index, 'currency', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('startDate')}
                    type="date"
                    value={formatDate(item.start_date, 'yyyy-MM-dd')}
                    onChange={(e) => handlePriceChange(index, 'start_date', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('endDate')}
                    type="date"
                    value={item.end_date ? formatDate(item.end_date, 'yyyy-MM-dd') : ''}
                    onChange={(e) => handlePriceChange(index, 'end_date', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    onClick={() => handleRemovePrice(index)}
                    disabled={isLoading}
                    color="error"
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={handleAddPrice}
        disabled={isLoading}
        sx={{ mb: 2 }}
      >
        {t('addPrice')}
      </Button>
    </Box>
  );
};

export default PricesTab;
