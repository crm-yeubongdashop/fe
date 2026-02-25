import React from 'react';
import {
  Popover,
  List,
  ListItem,
  ListItemText,
  TextField,
  InputAdornment,
  Typography,
  Box,
  Divider,
  Chip,
  ListItemButton,
  Avatar,
  ListItemAvatar
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useLanguage } from '../../../contexts/languageUtils';
import { InventorySelectorProps } from './types';

const InventorySelector: React.FC<InventorySelectorProps> = ({
  inventoryAnchorEl,
  inventorySearch,
  filteredInventory,
  handleInventoryClose,
  handleInventorySearch,
  handleAddInventoryItem
}) => {
  const { t } = useLanguage();
  const open = Boolean(inventoryAnchorEl);

  return (
    <Popover
      open={open}
      anchorEl={inventoryAnchorEl}
      onClose={handleInventoryClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'left',
      }}
      PaperProps={{
        sx: { width: 400, maxHeight: 500 }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          {t('selectInventoryItem')}
        </Typography>
        
        <TextField
          fullWidth
          placeholder={t('searchInventory')}
          value={inventorySearch}
          onChange={handleInventorySearch}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          size="small"
          sx={{ mb: 2 }}
        />
        
        <Divider />
        
        {filteredInventory.length === 0 ? (
          <Typography variant="body2" sx={{ py: 2, textAlign: 'center' }}>
            {t('noInventoryFound')}
          </Typography>
        ) : (
          <List sx={{ pt: 0 }}>
            {filteredInventory.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  onClick={() => {
                    handleAddInventoryItem(item);
                    handleInventoryClose();
                  }}
                  sx={{ 
                    borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
                    '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.04)' }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      src={item.product_image}
                      alt={item.product_name}
                      variant="rounded"
                      sx={{ width: 48, height: 48 }}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body1">{item.product_name}</Typography>
                        <Typography variant="body2" color="primary">${item.price.toFixed(2)}</Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        <Chip 
                          label={`${t('size')}: ${item.size}`} 
                          size="small" 
                          variant="outlined"
                          sx={{ mr: 1, fontSize: '0.7rem' }}
                        />
                        <Chip 
                          label={`${t('color')}: ${item.color}`} 
                          size="small" 
                          variant="outlined"
                          sx={{ mr: 1, fontSize: '0.7rem' }}
                        />
                        <Chip 
                          label={`${t('stock')}: ${item.quantity}`} 
                          size="small" 
                          color={item.quantity > 0 ? 'success' : 'error'}
                          sx={{ fontSize: '0.7rem' }}
                        />
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Popover>
  );
};

export default InventorySelector; 