import React from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  InputAdornment, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Grid
} from '@mui/material';
import { 
  Search as SearchIcon, 
  Add as AddIcon 
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { OrdersToolbarProps } from './types';

const OrdersToolbar: React.FC<OrdersToolbarProps> = ({
  searchQuery,
  statusFilter,
  handleSearchChange,
  handleStatusFilterChange,
  handleAddOrderClick
}) => {
  const { t } = useLanguage();

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2} alignItems="center">
        {/* Search field */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            fullWidth
            placeholder={t('searchByPhone')}
            value={searchQuery}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            variant="outlined"
            size="small"
          />
        </Grid>

        {/* Status filter */}
        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth size="small">
            <InputLabel id="status-filter-label">{t('status')}</InputLabel>
            <Select
              labelId="status-filter-label"
              id="status-filter"
              value={statusFilter}
              label={t('status')}
              onChange={handleStatusFilterChange}
            >
              <MenuItem value="">{t('all')}</MenuItem>
              <MenuItem value="shipment_requested">{t('shipmentRequested')}</MenuItem>
              <MenuItem value="packed">{t('packed')}</MenuItem>
              <MenuItem value="picked">{t('picked')}</MenuItem>
              <MenuItem value="delivering">{t('delivering')}</MenuItem>
              <MenuItem value="delivered">{t('delivered')}</MenuItem>
              <MenuItem value="return_processing">{t('returnProcessing')}</MenuItem>
              <MenuItem value="returned">{t('returned')}</MenuItem>
              <MenuItem value="canceled">{t('canceled')}</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Add order button */}
        <Grid item xs={12} sm={12} md={5} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleAddOrderClick}
          >
            {t('addOrder')}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OrdersToolbar; 