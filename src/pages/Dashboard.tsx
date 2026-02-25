import { useState, useMemo } from 'react';
import { 
  Box, 
  Grid, 
  Paper, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Card,
  CardContent,
  Chip,
  alpha,
  useTheme as useMuiTheme,
  PaletteColor,
  Stack,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { 
  Inventory as InventoryIcon, 
  ShoppingCart as ShoppingCartIcon, 
  AttachMoney as MoneyIcon, 
  TrendingUp as TrendingUpIcon,
  Pending as PendingIcon
} from '@mui/icons-material';
import { useTheme } from '../contexts/themeUtils';
import { useProduct } from '../hooks/useProduct';
import { useOrders } from '../hooks/useOrders';
import { useLanguage } from '../contexts/languageUtils';
import { format, subDays } from 'date-fns';

type ColorKey = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error';

// Status chip colors
const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  pending_payment: 'warning',
  shipment_requested: 'info',
  packed: 'info',
  picked: 'info',
  delivering: 'primary',
  delivered: 'success',
  return_processing: 'error',
  returned: 'error',
  canceled: 'error',
  refunded: 'error',
};

// Status display names
const statusDisplayNames: Record<string, string> = {
  pending_payment: 'Pending Payment',
  shipment_requested: 'Shipment Requested',
  packed: 'Packed',
  picked: 'Picked',
  delivering: 'Delivering',
  delivered: 'Delivered',
  return_processing: 'Return Processing',
  returned: 'Returned',
  canceled: 'Canceled',
  refunded: 'Refunded',
};

// Status groups
const DELIVERED_STATUSES = ['delivered'];
const PROVISIONAL_STATUSES = ['shipment_requested', 'packed', 'picked', 'delivering'];

const Dashboard = () => {
  const { mode } = useTheme();
  const muiTheme = useMuiTheme();
  const { t } = useLanguage();
  
  // Date range state for filtering
  const [startDate, setStartDate] = useState<Date | null>(subDays(new Date(), 30));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  
  // Get products using hook
  const { useProducts } = useProduct();
  const { products, isLoading: isLoadingProducts } = useProducts({
    page: 1,
    page_size: 100 // Get all products for calculating inventory
  });
  
  // Get orders using hook with date filters
  const dateRangeParams = useMemo(() => {
    return {
      start_date: startDate ? format(startDate, 'yyyy-MM-dd') : undefined,
      end_date: endDate ? format(endDate, 'yyyy-MM-dd') : undefined,
    };
  }, [startDate, endDate]);
  
  const { 
    orders, 
    isLoadingOrders,
    calculateOrderTotals
  } = useOrders({
    ...dateRangeParams,
    page: 1,
    page_size: 100 // Get all orders within date range
  });
  
  // Get previous period orders for growth calculation
  const previousDateRange = useMemo(() => {
    if (!startDate || !endDate) return {};
    
    // Calculate the length of the current period in days
    const currentPeriodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate the previous period dates (same length, just before the start date)
    const previousEndDate = subDays(startDate, 1);
    const previousStartDate = subDays(previousEndDate, currentPeriodDays - 1);
    
    return {
      start_date: format(previousStartDate, 'yyyy-MM-dd'),
      end_date: format(previousEndDate, 'yyyy-MM-dd'),
    };
  }, [startDate, endDate]);
  
  const { 
    orders: previousOrders, 
    isLoadingOrders: isLoadingPreviousOrders
  } = useOrders({
    ...previousDateRange,
    page: 1,
    page_size: 100
  });
  
  // Calculate metrics
  const metrics = useMemo(() => {
    // Count actual products, not sum of inventory
    const totalProducts = products.length;
    
    // Calculate revenues based on order status
    const filteredDeliveredOrders = orders.filter(order => DELIVERED_STATUSES.includes(order.status));
    const deliveredRevenue = filteredDeliveredOrders.length > 0
      ? filteredDeliveredOrders.reduce((total, order) => {
          const { total: orderTotal } = calculateOrderTotals(order);
          return total + orderTotal;
        }, 0)
      : 0;
    
    const filteredProvisionalOrders = orders.filter(order => PROVISIONAL_STATUSES.includes(order.status));
    const provisionalRevenue = filteredProvisionalOrders.length > 0
      ? filteredProvisionalOrders.reduce((total, order) => {
          const { total: orderTotal } = calculateOrderTotals(order);
          return total + orderTotal;
        }, 0)
      : 0;
    
    const totalRevenue = deliveredRevenue + provisionalRevenue;
    
    // Calculate previous period revenue for growth (only count delivered orders)
    const filteredPreviousDeliveredOrders = previousOrders.filter(order => DELIVERED_STATUSES.includes(order.status));
    const previousDeliveredRevenue = filteredPreviousDeliveredOrders.length > 0
      ? filteredPreviousDeliveredOrders.reduce((total, order) => {
          const { total: orderTotal } = calculateOrderTotals(order);
          return total + orderTotal;
        }, 0)
      : 0;
    
    // Calculate growth percentage based on delivered revenue
    let growthPercentage = 0;
    if (previousDeliveredRevenue > 0) {
      growthPercentage = ((deliveredRevenue - previousDeliveredRevenue) / previousDeliveredRevenue) * 100;
    }
    
    return {
      totalProducts,
      totalOrders: orders.length,
      deliveredRevenue,
      provisionalRevenue,
      totalRevenue,
      growthPercentage
    };
  }, [products, orders, previousOrders, calculateOrderTotals]);
  
  // Get the summary data for dashboard cards
  const summaryData = useMemo(() => [
    { 
      title: t('totalProducts'), 
      value: metrics.totalProducts.toString(), 
      icon: <InventoryIcon color="primary" sx={{ fontSize: 40 }} />, 
      colorKey: 'primary' as ColorKey,
      isLoading: isLoadingProducts
    },
    { 
      title: t('totalOrders'), 
      value: metrics.totalOrders.toString(), 
      icon: <ShoppingCartIcon color="secondary" sx={{ fontSize: 40 }} />, 
      colorKey: 'secondary' as ColorKey,
      isLoading: isLoadingOrders
    },
    { 
      title: t('revenue'), 
      value: `$${metrics.deliveredRevenue.toFixed(2)}`, 
      secondaryValue: `+$${metrics.provisionalRevenue.toFixed(2)}`,
      secondaryLabel: t('prov'),
      icon: <MoneyIcon sx={{ fontSize: 40, color: 'success.main' }} />, 
      colorKey: 'success' as ColorKey,
      isLoading: isLoadingOrders
    },
    { 
      title: t('growth'), 
      value: `${metrics.growthPercentage > 0 ? '+' : ''}${metrics.growthPercentage.toFixed(2)}%`, 
      icon: <TrendingUpIcon sx={{ fontSize: 40, color: 'info.main' }} />, 
      colorKey: metrics.growthPercentage >= 0 ? 'info' : 'error' as ColorKey,
      isLoading: isLoadingOrders || isLoadingPreviousOrders
    },
  ], [metrics, t, isLoadingProducts, isLoadingOrders, isLoadingPreviousOrders]);
  
  // Get recent orders (last 5)
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 5);
  }, [orders]);
  
  // Get low stock products (less than 10 items)
  const lowStockProducts = useMemo(() => {
    return products.filter(product => {
      const totalStock = product.inventories?.reduce((total, inv) => total + inv.quantity, 0) || 0;
      return totalStock < 10 && totalStock > 0;
    }).slice(0, 5);
  }, [products]);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
        {t('dashboard')}
      </Typography>
      
      {/* Date Range Filter */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 3 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Typography variant="subtitle1" sx={{ minWidth: { xs: '100%', sm: 80 }, mb: { xs: 1, sm: 0 } }}>
              {t('dateRange')}:
            </Typography>
            <DatePicker
              label={t('fromDate')}
              value={startDate}
              onChange={(newValue: Date | null) => setStartDate(newValue)}
              slotProps={{ 
                textField: { 
                  size: 'small', 
                  fullWidth: true,
                  margin: 'dense'
                } 
              }}
            />
            <Typography sx={{ display: { xs: 'none', sm: 'block' } }}>-</Typography>
            <DatePicker
              label={t('toDate')}
              value={endDate}
              onChange={(newValue: Date | null) => setEndDate(newValue)}
              slotProps={{ 
                textField: { 
                  size: 'small', 
                  fullWidth: true,
                  margin: 'dense'
                } 
              }}
            />
          </Stack>
        </LocalizationProvider>
      </Paper>

      {/* Summary Cards */}
      <Grid container spacing={{xs: 1, sm: 2}} sx={{ mb: 3 }}>
        {summaryData.map((item, index) => {
          const color = muiTheme.palette[item.colorKey] as PaletteColor;
          const bgColor = mode === 'light' 
            ? alpha(color.main, 0.1)
            : alpha(color.dark || color.main, 0.2);
          
          return (
            <Grid item xs={6} sm={6} md={3} key={index}>
              <Card sx={{ 
                height: '100%', 
                backgroundColor: bgColor,
                borderLeft: `4px solid ${color.main}`,
                transition: 'all 0.3s ease'
              }}>
                <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    flexDirection: { xs: 'column', sm: 'row' },
                    height: '100%'
                  }}>
                    <Box sx={{ mb: { xs: 1, sm: 0 }, textAlign: { xs: 'center', sm: 'left' }, width: '100%' }}>
                      {item.isLoading ? (
                        <CircularProgress size={24} />
                      ) : (
                        <>
                          <Typography variant="h6" component="div" sx={{ 
                            fontWeight: 'bold',
                            fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                            color: color.main,
                            whiteSpace: 'nowrap'
                          }}>
                            {item.value}
                          </Typography>
                          {item.secondaryValue && (
                            <Tooltip title={item.secondaryLabel || ''}>
                              <Typography variant="caption" sx={{ 
                                display: 'flex', 
                                alignItems: 'center',
                                color: 'text.secondary',
                                mt: 0.5,
                                fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' }
                              }}>
                                <PendingIcon sx={{ fontSize: { xs: 10, sm: 12, md: 14 }, mr: 0.5 }} />
                                {item.secondaryValue} {item.secondaryLabel}
                              </Typography>
                            </Tooltip>
                          )}
                        </>
                      )}
                      <Typography variant="body2" color="text.secondary" sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' }
                      }}>
                        {item.title}
                      </Typography>
                    </Box>
                    <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                      {item.icon}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Recent Orders */}
      <Paper sx={{ p: { xs: 1, sm: 2 }, mb: 3, overflowX: 'auto' }}>
        <Typography variant="h6" sx={{ mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
          {t('recentOrders')}
        </Typography>
        <TableContainer>
          <Table size="small" sx={{ minWidth: { xs: 450, sm: 650 } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('orderId')}</TableCell>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('customer')}</TableCell>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('date')}</TableCell>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('status')}</TableCell>
                <TableCell align="right" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('total')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoadingOrders ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} />
                  </TableCell>
                </TableRow>
              ) : recentOrders.length > 0 ? (
                recentOrders.map((order) => {
                  const { total } = calculateOrderTotals(order);
                  return (
                    <TableRow key={order.id} hover>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, maxWidth: { xs: 60, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis' }}>{order.id}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{order.customer_name}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, whiteSpace: 'nowrap' }}>{format(new Date(order.created_at), 'yyyy-MM-dd')}</TableCell>
                      <TableCell>
                        <Chip 
                          label={statusDisplayNames[order.status] || order.status} 
                          color={statusColors[order.status] || 'default'} 
                          size="small" 
                          sx={{ fontSize: { xs: '0.65rem', sm: '0.7rem' }, height: { xs: 20, sm: 24 } }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, whiteSpace: 'nowrap' }}>${total.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    {t('noOrdersFound')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Low Stock Products */}
      <Paper sx={{ p: { xs: 1, sm: 2 }, overflowX: 'auto' }}>
        <Typography variant="h6" sx={{ mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
          {t('lowStockProducts')}
        </Typography>
        <TableContainer>
          <Table size="small" sx={{ minWidth: { xs: 400, sm: 600 } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('product')}</TableCell>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('sku')}</TableCell>
                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('category')}</TableCell>
                <TableCell align="right" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('stock')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoadingProducts ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} />
                  </TableCell>
                </TableRow>
              ) : lowStockProducts.length > 0 ? (
                lowStockProducts.map((product) => {
                  const totalStock = product.inventories?.reduce((total, inv) => total + inv.quantity, 0) || 0;
                  return (
                    <TableRow key={product.id} hover>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{product.name}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{product.sku}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{product.category}</TableCell>
                      <TableCell align="right">
                        <Chip 
                          label={totalStock} 
                          color={totalStock <= 3 ? 'error' : 'warning'} 
                          size="small" 
                          sx={{ fontSize: { xs: '0.65rem', sm: '0.7rem' }, height: { xs: 20, sm: 24 } }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    {t('noLowStockProducts')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default Dashboard; 