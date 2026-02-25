import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { useLanguage } from '../../contexts/languageUtils';
import useAuth from '../../hooks/useAuth';

interface LogoutButtonProps {
  variant?: 'text' | 'outlined' | 'contained';
  color?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}

const LogoutButton = ({ 
  variant = 'contained', 
  color = 'primary', 
  size = 'medium',
  fullWidth = false
}: LogoutButtonProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  return (
    <>
      <Button 
        variant={variant} 
        color={color} 
        size={size}
        fullWidth={fullWidth}
        onClick={handleClickOpen}
      >
        {t('logout')}
      </Button>
      
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
      >
        <DialogTitle id="logout-dialog-title">
          {t('logoutConfirmation')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="logout-dialog-description">
            {t('logoutConfirmationMessage')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            {t('cancel')}
          </Button>
          <Button onClick={handleLogout} color="error" autoFocus>
            {t('logout')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default LogoutButton; 