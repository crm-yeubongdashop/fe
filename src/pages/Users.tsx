import { useState } from 'react';
import {
  Box,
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
  Chip,
  Avatar,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  CircularProgress,
  Alert,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/languageUtils';
import { useTheme } from '../contexts/themeUtils';
import UserDialog from '../components/users/UserDialog';
import { useGetUsersQuery, useUpdateTelegramIdMutation } from '../store/features/user';

// Updated interface matching the new API response structure
interface UserData {
  id: string;
  created_at: string;
  updated_at: string;
  username: string;
  email: string;
  phone: string;
  is_active: boolean;
  telegram_id?: number;
  roles: string[];
}

// Interface for the UserDialog component (same structure as UserData)
interface UserDialogData {
  id: string;
  created_at: string;
  updated_at: string;
  username: string;
  email: string;
  phone: string;
  is_active: boolean;
  telegram_id?: number;
  roles: string[];
}

const Users = () => {
  const { t } = useLanguage();
  const { mode } = useTheme(); // Used for conditional styling based on theme
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  
  // New states for Telegram ID
  const [telegramDialogOpen, setTelegramDialogOpen] = useState(false);
  const [telegramIdInput, setTelegramIdInput] = useState('');
  const [userToUpdateTelegram, setUserToUpdateTelegram] = useState<UserData | null>(null);
  
  // Fetch users from API
  const { 
    data: usersResponse, 
    isLoading, 
    isError, 
    error,
    refetch 
  } = useGetUsersQuery({ 
    page: page + 1, // API uses 1-based indexing
    page_size: rowsPerPage 
  });
  
  // Update Telegram ID mutation
  const [updateTelegramId, { isLoading: isUpdatingTelegram }] = useUpdateTelegramIdMutation();
  
  // Filter users based on search query and filters
  const filteredUsers = usersResponse?.users?.filter(user => {
    const matchesSearch = 
      searchQuery === '' || 
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = 
      roleFilter === 'all' || 
      user.roles.some(role => role === roleFilter);
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && user.is_active) || 
      (statusFilter === 'inactive' && !user.is_active);
    
    return matchesSearch && matchesRole && matchesStatus;
  }) || [];
  
  // Pagination handlers
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Filter handlers
  const handleRoleFilterChange = (event: SelectChangeEvent) => {
    setRoleFilter(event.target.value);
  };
  
  const handleStatusFilterChange = (event: SelectChangeEvent) => {
    setStatusFilter(event.target.value);
  };
  
  // User dialog handlers
  const handleOpenUserDialog = (user: UserData) => {
    setSelectedUser(user);
    setUserDialogOpen(true);
  };
  
  const handleCloseUserDialog = () => {
    setUserDialogOpen(false);
  };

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

  // New handlers for Telegram ID
  const handleOpenTelegramDialog = (user: UserData, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent opening the user dialog
    setUserToUpdateTelegram(user);
    setTelegramIdInput(user.telegram_id?.toString() || '');
    setTelegramDialogOpen(true);
  };

  const handleCloseTelegramDialog = () => {
    setTelegramDialogOpen(false);
    setUserToUpdateTelegram(null);
    setTelegramIdInput('');
  };

  const handleUpdateTelegramId = async () => {
    if (!userToUpdateTelegram) return;
    
    try {
      console.log('userToUpdateTelegram', userToUpdateTelegram);
      
      // Make sure telegramIdInput is a valid number
      const telegramId = parseInt(telegramIdInput, 10);
      if (isNaN(telegramId)) {
        console.error('Invalid Telegram ID');
        return;
      }
      
      await updateTelegramId({
        id: userToUpdateTelegram.id,
        data: { telegram_id: telegramId }
      }).unwrap();
      
      handleCloseTelegramDialog();
      refetch(); // Refresh the users list
    } catch (error) {
      console.error('Failed to update Telegram ID:', error);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          {t('users')}
        </Typography>
        
        <Button 
          startIcon={<RefreshIcon />} 
          onClick={() => refetch()}
          disabled={isLoading}
        >
          {t('refresh')}
        </Button>
      </Box>

      {/* Error message */}
      {isError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error instanceof Error ? error.message : t('errorLoadingUsers')}
        </Alert>
      )}

      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' }, 
          gap: 2, 
          alignItems: { xs: 'stretch', sm: 'center' } 
        }}>
          <TextField
            placeholder={t('search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            variant="outlined"
            size="small"
            sx={{ flexGrow: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={roleFilter}
              onChange={handleRoleFilterChange}
              displayEmpty
            >
              <MenuItem value="all">{t('allRoles')}</MenuItem>
              <MenuItem value="admin">{t('admin')}</MenuItem>
              <MenuItem value="agent">{t('agent')}</MenuItem>
              <MenuItem value="staff">{t('staff')}</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              displayEmpty
            >
              <MenuItem value="all">{t('allStatuses')}</MenuItem>
              <MenuItem value="active">{t('active')}</MenuItem>
              <MenuItem value="inactive">{t('inactive')}</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Users Table */}
      <Paper 
        sx={{ 
          width: '100%', 
          overflow: 'hidden',
          bgcolor: mode === 'dark' ? 'background.paper' : 'background.default'
        }}
      >
        <TableContainer>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Table size="medium">
              <TableHead>
                <TableRow>
                  <TableCell>{t('user')}</TableCell>
                  <TableCell>{t('email')}</TableCell>
                  <TableCell>{t('role')}</TableCell>
                  <TableCell>{t('status')}</TableCell>
                  <TableCell>{t('telegramId')}</TableCell>
                  <TableCell>{t('created')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((user) => (
                  <TableRow 
                    key={user.id} 
                    hover
                    onClick={() => handleOpenUserDialog(user)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: user.roles.some(r => r === 'admin') ? 'error.main' : 
                                    user.roles.some(r => r === 'agent') ? 'primary.main' : 'success.main',
                            width: 36, 
                            height: 36,
                            mr: 2
                          }}
                        >
                          {getUserInitials(user.username)}
                        </Avatar>
                        <Box>
                          <Typography variant="body1">{user.username}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.phone || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      {Array.from(new Set(user.roles)).map((role, index) => (
                        <Chip 
                          key={`${role}-${index}`}
                          label={getRoleDisplayName(role)}
                          size="small"
                          color={getRoleColor(role) as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={user.is_active ? t('active') : t('inactive')}
                        size="small"
                        color={user.is_active ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body2">
                          {user.telegram_id || '-'}
                        </Typography>
                        <IconButton 
                          size="small" 
                          onClick={(e) => handleOpenTelegramDialog(user, e)}
                          sx={{ ml: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>{formatDate(user.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={t('rowsPerPage')}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t('of')} ${count}`}
        />
      </Paper>

      {/* User Dialog */}
      <UserDialog
        open={userDialogOpen}
        onClose={handleCloseUserDialog}
        user={selectedUser as UserDialogData}
      />

      {/* Telegram ID Dialog */}
      <Dialog open={telegramDialogOpen} onClose={handleCloseTelegramDialog}>
        <DialogTitle>{t('updateTelegramId')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={t('telegramId')}
            type="number"
            fullWidth
            variant="outlined"
            value={telegramIdInput}
            onChange={(e) => setTelegramIdInput(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseTelegramDialog}>{t('cancel')}</Button>
          <Button 
            onClick={handleUpdateTelegramId} 
            disabled={isUpdatingTelegram || !telegramIdInput}
            color="primary"
          >
            {isUpdatingTelegram ? <CircularProgress size={24} /> : t('update')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users; 