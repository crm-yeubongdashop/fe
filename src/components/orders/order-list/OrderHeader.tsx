import { Box, Typography } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import OrderFilters from './OrderFilters';
import { SelectChangeEvent } from '@mui/material';

interface OrderHeaderProps {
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

const OrderHeader = ({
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
}: OrderHeaderProps) => {
  const { t } = useLanguage();

  return (
    <>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">{t('orders')}</Typography>
      </Box>

      <OrderFilters 
        statusFilter={statusFilter}
        phoneFilter={phoneFilter}
        trackingFilter={trackingFilter}
        fromDate={fromDate}
        toDate={toDate}
        isSearchingTracking={isSearchingTracking}
        onPhoneFilterChange={onPhoneFilterChange}
        onTrackingFilterChange={onTrackingFilterChange}
        onStatusFilterChange={onStatusFilterChange}
        onFromDateChange={onFromDateChange}
        onToDateChange={onToDateChange}
        onClearFilters={onClearFilters}
        onAddOrderClick={onAddOrderClick}
        onSearchByTracking={onSearchByTracking}
      />
    </>
  );
};

export default OrderHeader; 