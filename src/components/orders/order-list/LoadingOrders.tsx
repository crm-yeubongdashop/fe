import { Box, CircularProgress } from '@mui/material';

const LoadingOrders = () => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
      <CircularProgress />
    </Box>
  );
};

export default LoadingOrders; 