import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  MenuItem,
  Box,
  Typography,
  IconButton,
  Badge,
  Divider,
  Tooltip,
  FormControlLabel,
  Switch,
  Button,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  MarkEmailRead as MarkReadIcon,
  SignalWifi4Bar as ConnectedIcon,
  SignalWifiOff as DisconnectedIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../contexts/languageUtils';
import { useTheme as useThemeContext } from '../../contexts/themeUtils';
import { useNotifications } from '../../hooks/useNotifications';
import { useWebSocketContext } from '../../contexts/webSocketUtils';
import { formatDistanceToNow } from 'date-fns';

const NotificationsMenu = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const { t } = useLanguage();
  const { mode } = useThemeContext();
  const navigate = useNavigate();
  const { isConnected, connectionAttempts } = useWebSocketContext();
  
  // Use our custom notifications hook
  const { 
    notifications,
    unreadCount,
    isLoading,
    handleMarkAsRead,
    handleMarkAllAsRead,
    isSubmitting,
  } = useNotifications({ 
    unread_only: showUnreadOnly,
    page: 1,
    page_size: 10,
  });

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleToggleUnreadOnly = () => {
    setShowUnreadOnly(!showUnreadOnly);
  };

  const handleReadNotification = async (id: string, redirectUrl?: string) => {
    try {
      await handleMarkAsRead(id);
      
      // If the notification has a redirect URL, navigate to it
      if (redirectUrl) {
        handleClose();
        navigate(redirectUrl);
      }
    } catch (_error) {
      console.error('Failed to mark notification as read:', _error);
    }
  };

  const handleMarkAll = async () => {
    try {
      await handleMarkAllAsRead();
    } catch (_error) {
      console.error('Failed to mark all notifications as read:', _error);
    }
  };

  // Format date to relative time (e.g., "5 minutes ago")
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return dateString;
    }
  };

  // Get an appropriate icon for the notification type
  const getNotificationTypeIcon = (type: string) => {
    switch (type) {
      case 'order_created':
      case 'order_status_changed':
      case 'order_payment_received':
      case 'order_shipped':
      case 'order_delivered':
      case 'order_cancelled':
        return '🛒';
      
      case 'product_created':
      case 'product_updated':
      case 'product_deleted':
      case 'product_price_changed':
        return '📦';
      
      case 'low_stock':
      case 'out_of_stock':
      case 'back_in_stock':
      case 'inventory_updated':
        return '⚠️';
      
      case 'user_registered':
      case 'user_login':
      case 'password_changed':
      case 'user_role_changed':
        return '👤';
      
      case 'system_maintenance':
      case 'error_alert':
        return '🔧';
      
      default:
        return '📣';
    }
  };

  // Get connection status text
  const getConnectionStatusText = () => {
    if (isConnected) return t('connected');
    if (connectionAttempts > 0) return `${t('connecting')} (${connectionAttempts})`;
    return t('disconnected');
  };

  // Get connection status color
  const getConnectionStatusColor = () => {
    if (isConnected) return "success";
    if (connectionAttempts > 0) return "warning";
    return "error";
  };

  return (
    <>
      <Box sx={{ position: 'relative' }}>
        <IconButton
          size="medium"
          color="inherit"
          onClick={handleClick}
          sx={{ ml: 1 }}
        >
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
        
        {/* WebSocket connection status indicator */}
        <Box 
          sx={{ 
            position: 'absolute', 
            bottom: -2, 
            right: -2,
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: isConnected ? 'success.main' : connectionAttempts > 0 ? 'warning.main' : 'error.main',
            border: '2px solid',
            borderColor: mode === 'dark' ? 'background.paper' : '#fff',
          }}
        />
      </Box>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: { 
            width: { xs: '90vw', sm: 320 },
            maxWidth: '90vw',
            maxHeight: { xs: '80vh', sm: 400 },
          }
        }}
      >
        <div>
          <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1">{t('notifications')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Tooltip title={getConnectionStatusText()}>
                <Chip
                  icon={isConnected ? <ConnectedIcon fontSize="small" /> : <DisconnectedIcon fontSize="small" />}
                  label={getConnectionStatusText()}
                  color={getConnectionStatusColor()}
                  size="small"
                  sx={{ mr: 1, height: 24, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}
                />
              </Tooltip>
              <Tooltip title={t('markAllAsRead')}>
                <span>
                  <IconButton 
                    size="small"
                    onClick={handleMarkAll}
                    disabled={unreadCount === 0 || isSubmitting}
                  >
                    {isSubmitting ? (
                      <CircularProgress size={16} />
                    ) : (
                      <MarkReadIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Box>
          
          <Divider />
          
          <Box sx={{ px: 2, py: 0.5 }}>
            <FormControlLabel
              control={
                <Switch 
                  size="small" 
                  checked={showUnreadOnly} 
                  onChange={handleToggleUnreadOnly}
                />
              }
              label={<Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{t('unreadOnly')}</Typography>}
            />
          </Box>
          
          <Divider />
          
          {isLoading ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : notifications.length > 0 ? (
            notifications.map((notification) => (
              <MenuItem 
                key={notification.id} 
                onClick={() => handleReadNotification(notification.id, notification.redirect_url)}
                sx={{ 
                  backgroundColor: notification.is_read ? 'inherit' : 
                    mode === 'light' ? 'rgba(25, 118, 210, 0.08)' : 'rgba(144, 202, 249, 0.08)',
                  py: 1,
                  px: { xs: 1, sm: 2 }
                }}
              >
                <Box sx={{ mr: 1, fontSize: { xs: '1rem', sm: '1.2rem' } }}>
                  {getNotificationTypeIcon(notification.type)}
                </Box>
                <Box sx={{ width: '100%' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    <Typography variant="subtitle2" sx={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      mr: 1,
                      flex: '1 1 auto'
                    }}>
                      {notification.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ 
                      fontSize: { xs: '0.65rem', sm: '0.7rem' },
                      whiteSpace: 'nowrap'
                    }}>
                      {formatTime(notification.created_at)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {notification.message}
                  </Typography>
                </Box>
              </MenuItem>
            ))
          ) : (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {t('noNotifications')}
              </Typography>
            </Box>
          )}
          
          <Divider />
          
          <Box sx={{ p: 1 }}>
            <Button 
              fullWidth 
              size="small"
              onClick={() => {
                handleClose();
                navigate('/notifications');
              }}
              sx={{ textTransform: 'none' }}
            >
              {t('showAllNotifications')}
            </Button>
          </Box>
        </div>
      </Menu>
    </>
  );
};

export default NotificationsMenu; 