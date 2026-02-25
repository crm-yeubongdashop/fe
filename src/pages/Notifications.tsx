import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Box,
  Chip,
  FormControlLabel,
  Switch,
  Tooltip,
  Card,
  CardContent,
  CircularProgress,
  Button,
  Alert,
  Stack,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  MarkEmailRead as MarkAllReadIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/languageUtils';
import { useNotifications } from '../hooks/useNotifications';
import { useWebSocketContext } from '../contexts/webSocketUtils';
import { format } from 'date-fns';

// Define types for notification color
type NotificationColorType = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

const Notifications: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isConnected } = useWebSocketContext();
  
  // Use the notifications hook with pagination
  const {
    notifications,
    unreadCount,
    isLoading,
    isSubmitting,
    errorMessage,
    successMessage,
    handleMarkAsRead,
    handleMarkAllAsRead,
    refetchNotifications,
  } = useNotifications({
    page: page + 1,
    page_size: rowsPerPage,
    unread_only: showUnreadOnly,
  });

  // Refresh notifications when page or rowsPerPage changes
  useEffect(() => {
    refetchNotifications();
  }, [page, rowsPerPage, showUnreadOnly, refetchNotifications]);

  // Handle search filter
  const filteredNotifications = notifications.filter(notification => 
    notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    notification.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle page change
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle notification click
  const handleNotificationClick = async (id: string, redirectUrl?: string) => {
    try {
      await handleMarkAsRead(id);
      
      // If the notification has a redirect URL, navigate to it
      if (redirectUrl) {
        navigate(redirectUrl);
      }
    } catch {
      console.error('Failed to mark notification as read:');
    }
  };

  // Get notification type label
  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'order_created':
      case 'order_status_changed':
      case 'order_payment_received':
      case 'order_shipped':
      case 'order_delivered':
      case 'order_cancelled':
        return t('order');
      
      case 'product_created':
      case 'product_updated':
      case 'product_deleted':
      case 'product_price_changed':
        return t('product');
      
      case 'low_stock':
      case 'out_of_stock':
      case 'back_in_stock':
      case 'inventory_updated':
        return t('inventory');
      
      case 'user_registered':
      case 'user_login':
      case 'password_changed':
      case 'user_role_changed':
        return t('user');
      
      case 'system_maintenance':
      case 'error_alert':
        return t('system');
      
      default:
        return t('notification');
    }
  };

  // Get notification type color
  const getNotificationTypeColor = (type: string): NotificationColorType => {
    if (type.includes('order')) return 'primary';
    if (type.includes('product')) return 'secondary';
    if (type.includes('inventory') || type.includes('stock')) return 'warning';
    if (type.includes('user')) return 'info';
    if (type.includes('system') || type.includes('error')) return 'error';
    return 'default';
  };

  // Format date
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPpp');
    } catch {
      return dateString;
    }
  };

  return (
    <div>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">{t('notifications')}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Chip 
            label={isConnected ? t('connected') : t('disconnected')} 
            color={isConnected ? "success" : "error"} 
            size="small"
            sx={{ mr: 2 }}
          />
          <Chip 
            label={`${t('unread')}: ${unreadCount}`} 
            color={unreadCount > 0 ? "primary" : "default"} 
            size="small"
          />
        </Box>
      </Box>
      
      {/* Alerts */}
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>
      )}
      
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>{errorMessage}</Alert>
      )}
      
      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <TextField
            label={t('search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            size="small"
            sx={{ width: { xs: '100%', sm: 300 } }}
          />
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showUnreadOnly}
                  onChange={(e) => setShowUnreadOnly(e.target.checked)}
                  color="primary"
                />
              }
              label={t('unreadOnly')}
            />
            
            <Tooltip title={t('refresh')}>
              <IconButton onClick={() => refetchNotifications()} disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : <RefreshIcon />}
              </IconButton>
            </Tooltip>
            
            <Tooltip title={t('markAllAsRead')}>
              <span>
                <IconButton 
                  onClick={handleMarkAllAsRead} 
                  disabled={unreadCount === 0 || isSubmitting}
                  color="primary"
                >
                  <MarkAllReadIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Stack>
      </Paper>
      
      {/* Notifications list */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : filteredNotifications.length > 0 ? (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('type')}</TableCell>
                  <TableCell>{t('title')}</TableCell>
                  <TableCell>{t('message')}</TableCell>
                  <TableCell>{t('date')}</TableCell>
                  <TableCell>{t('status')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredNotifications.map((notification) => (
                  <TableRow 
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification.id, notification.redirect_url)}
                    sx={{ 
                      cursor: 'pointer',
                      backgroundColor: notification.is_read ? 'inherit' : 'rgba(25, 118, 210, 0.08)',
                      '&:hover': {
                        backgroundColor: notification.is_read ? 'rgba(0, 0, 0, 0.04)' : 'rgba(25, 118, 210, 0.12)',
                      }
                    }}
                  >
                    <TableCell>
                      <Chip 
                        label={getNotificationTypeLabel(notification.type)} 
                        color={getNotificationTypeColor(notification.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{notification.title}</TableCell>
                    <TableCell>{notification.message}</TableCell>
                    <TableCell>{formatDate(notification.created_at)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={notification.is_read ? t('read') : t('unread')} 
                        color={notification.is_read ? "default" : "primary"}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={-1} // We don't know the total count from the mock data
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      ) : (
        <Card sx={{ textAlign: 'center', p: 4 }}>
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {t('noNotificationsFound')}
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<RefreshIcon />}
              onClick={() => {
                setSearchTerm('');
                setShowUnreadOnly(false);
                refetchNotifications();
              }}
              sx={{ mt: 2 }}
            >
              {t('clearFilters')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Notifications; 