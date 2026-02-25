import { Alert, Button } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';

interface ErrorStateProps {
  errorMessage: string;
  onRetry: () => void;
}

const ErrorState = ({ errorMessage, onRetry }: ErrorStateProps) => {
  const { t } = useLanguage();
  
  return (
    <Alert 
      severity="error" 
      sx={{ mb: 2 }}
      action={
        <Button color="inherit" size="small" onClick={onRetry}>
          {t('retry')}
        </Button>
      }
    >
      {errorMessage || t('errorLoadingOrders')}
    </Alert>
  );
};

export default ErrorState; 