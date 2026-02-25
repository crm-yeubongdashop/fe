import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Avatar,
  Divider,
  Grid,
  IconButton,
} from '@mui/material';
import {
  Close as CloseIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../contexts/languageUtils';

// Updated interface matching the new API response structure
interface User {
  id: string;
  created_at: string;
  updated_at: string;
  username: string;
  email: string;
  phone: string;
  is_active: boolean;
  roles: string[];
}

interface UserDialogProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
}

const UserDialog: React.FC<UserDialogProps> = ({ open, onClose, user }) => {
  const { t } = useLanguage();

  if (!user) return null;

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Get user's initials for avatar
  const getUserInitials = (username: string) => {
    return username.substring(0, 2).toUpperCase();
  };

  // Get role display name
  const getRoleDisplayName = (roleName: string) => {
    switch (roleName) {
      case 'admin':
        return t('admin');
      case 'agent':
        return t('agent');
      case 'staff':
        return t('staff');
      default:
        return roleName;
    }
  };

  // Get role color
  const getRoleColor = (roleName: string) => {
    switch (roleName) {
      case 'admin':
        return 'error';
      case 'agent':
        return 'primary';
      case 'staff':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: 10,
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Typography variant="h6">{t('userDetails')}</Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <Divider />
      
      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Avatar
            sx={{
              bgcolor: user.roles.some(r => r === 'admin') ? 'error.main' : 
                      user.roles.some(r => r === 'agent') ? 'primary.main' : 'success.main',
              width: 80,
              height: 80,
              fontSize: '2rem',
              mb: 2
            }}
          >
            {getUserInitials(user.username)}
          </Avatar>
          
          <Typography variant="h5" gutterBottom>
            {user.username}
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mb: 1 }}>
            {user.roles.map((role) => (
              <Chip
                key={role}
                label={getRoleDisplayName(role)}
                color={getRoleColor(role) as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
                size="small"
              />
            ))}
          </Box>
          
          <Chip
            label={user.is_active ? t('active') : t('inactive')}
            color={user.is_active ? 'success' : 'default'}
            size="small"
            sx={{ mt: 1 }}
          />
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <EmailIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">{t('email')}:</Typography>
            </Box>
            <Typography variant="body2" sx={{ ml: 4 }}>
              {user.email}
            </Typography>
          </Grid>
          
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <PhoneIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">{t('phoneNumber')}:</Typography>
            </Box>
            <Typography variant="body2" sx={{ ml: 4 }}>
              {user.phone || '-'}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">{t('created')}:</Typography>
            </Box>
            <Typography variant="body2" sx={{ ml: 4 }}>
              {formatDate(user.created_at)}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="body1" fontWeight="medium">{t('updated')}:</Typography>
            </Box>
            <Typography variant="body2" sx={{ ml: 4 }}>
              {formatDate(user.updated_at)}
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} variant="outlined">
          {t('close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserDialog; 