import { Paper, Typography, Button } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';

interface NoOrdersFoundProps {
  hasActiveFilters: boolean;
  onAddOrderClick: () => void;
}

const NoOrdersFound = ({ hasActiveFilters, onAddOrderClick }: NoOrdersFoundProps) => {
  const { t } = useLanguage();
  
  return (
    <Paper sx={{ p: 4, textAlign: 'center' }}>
      <Typography variant="h6" gutterBottom>
        {t('noOrdersFound')}
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        {hasActiveFilters 
          ? t('noOrdersMatchingFilters') 
          : t('noOrdersYet')}
      </Typography>
      <Button 
        variant="contained" 
        color="primary" 
        onClick={onAddOrderClick}
        sx={{ mt: 2 }}
      >
        {t('createFirstOrder')}
      </Button>
    </Paper>
  );
};

export default NoOrdersFound; 