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
import { ProductInventory } from './types';

interface InventoryTabProps {
  inventoryItems: ProductInventory[];
  handleInventoryChange: (index: number, field: string, value: string | number) => void;
  handleAddInventory: () => void;
  handleRemoveInventory: (index: number) => void;
  isLoading: boolean;
}

const InventoryTab: React.FC<InventoryTabProps> = ({
  inventoryItems,
  handleInventoryChange,
  handleAddInventory,
  handleRemoveInventory,
  isLoading
}) => {
  const { t } = useLanguage();

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        {t('manageInventory')}
      </Typography>
      
      <TableContainer component={Paper} sx={{ mb: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('location')}</TableCell>
              <TableCell>{t('size')}</TableCell>
              <TableCell>{t('color')}</TableCell>
              <TableCell>{t('quantity')}</TableCell>
              <TableCell>{t('actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inventoryItems.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('location')}
                    value={item.location}
                    onChange={(e) => handleInventoryChange(index, 'location', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('size')}
                    value={item.size || ''}
                    onChange={(e) => handleInventoryChange(index, 'size', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    placeholder="S, M, L, XL..."
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('color')}
                    value={item.color || ''}
                    onChange={(e) => handleInventoryChange(index, 'color', e.target.value)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    placeholder="Red, Blue, Green..."
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    label={t('quantity')}
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleInventoryChange(index, 'quantity', parseInt(e.target.value, 10) || 0)}
                    disabled={isLoading}
                    variant="outlined"
                    size="small"
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    onClick={() => handleRemoveInventory(index)}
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
        onClick={handleAddInventory}
        disabled={isLoading}
        sx={{ mb: 2 }}
      >
        {t('addInventory')}
      </Button>
    </Box>
  );
};

export default InventoryTab; 