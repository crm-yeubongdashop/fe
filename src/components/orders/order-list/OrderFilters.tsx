import { 
  Box,
  Typography, 
  Paper,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import { 
  Search as SearchIcon,
  CalendarMonth as CalendarIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';

export interface OrderFiltersProps {
  statusFilter: string;
  phoneFilter: string;
  trackingFilter: string;
  fromDate: Date | null;
  toDate: Date | null;
  isSearchingTracking: boolean;
  onPhoneFilterChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onTrackingFilterChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusFilterChange: (event: SelectChangeEvent) => void;
  onFromDateChange: (date: Date | null) => void;
  onToDateChange: (date: Date | null) => void;
  onClearFilters: () => void;
  onAddOrderClick: () => void;
  onSearchByTracking: () => void;
}

const OrderFilters = ({
  statusFilter,
  phoneFilter,
  trackingFilter,
  fromDate,
  toDate,
  isSearchingTracking,
  onPhoneFilterChange,
  onTrackingFilterChange,
  onStatusFilterChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters,
  onAddOrderClick,
  onSearchByTracking
}: OrderFiltersProps) => {
  const { t } = useLanguage();

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ mb: 2 }}>{t('filters')}</Typography>
        </Grid>
        
        {/* Phone filter */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            fullWidth
            label={t('phoneNumber')}
            variant="outlined"
            size="small"
            value={phoneFilter}
            onChange={onPhoneFilterChange}
            placeholder={t('enterPhoneNumber')}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Grid>
        
        {/* Status filter */}
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth size="small">
            <InputLabel id="status-filter-label">{t('status')}</InputLabel>
            <Select
              labelId="status-filter-label"
              value={statusFilter}
              label={t('status')}
              onChange={onStatusFilterChange}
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
        
        {/* Date filters */}
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid item xs={12} sm={6} md={4}>
            <DatePicker
              label={t('fromDate')}
              value={fromDate}
              onChange={onFromDateChange}
              slotProps={{ 
                textField: { 
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }
                } 
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={4}>
            <DatePicker
              label={t('toDate')}
              value={toDate}
              onChange={onToDateChange}
              slotProps={{ 
                textField: { 
                  size: 'small', 
                  fullWidth: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }
                } 
              }}
            />
          </Grid>
        </LocalizationProvider>
        
        {/* Tracking number search */}
        <Grid item xs={12} sm={6} md={4}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              label={t('trackingNumber')}
              variant="outlined"
              size="small"
              value={trackingFilter}
              onChange={onTrackingFilterChange}
            />
            <Button 
              variant="contained" 
              onClick={onSearchByTracking}
              disabled={!trackingFilter || isSearchingTracking}
              sx={{ minWidth: '100px' }}
            >
              {isSearchingTracking ? <CircularProgress size={24} /> : t('find')}
            </Button>
          </Box>
        </Grid>
        
        {/* Action buttons */}
        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
          <Button 
            variant="outlined" 
            onClick={onClearFilters}
            startIcon={<ClearIcon />}
          >
            {t('clearFilters')}
          </Button>
          <Button 
            variant="contained" 
            onClick={onAddOrderClick}
            sx={{ ml: 2 }}
          >
            {t('addOrder')}
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default OrderFilters; 