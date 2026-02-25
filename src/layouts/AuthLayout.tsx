import { Outlet } from 'react-router-dom';
import { Box, Container, Paper, Typography, IconButton, Tooltip, FormControl, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { Brightness4 as DarkModeIcon, Brightness7 as LightModeIcon } from '@mui/icons-material';
import { useTheme } from '../contexts/themeUtils';
import { useLanguage } from '../contexts/languageUtils';

const AuthLayout = () => {
  const { mode, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const handleLanguageChange = (event: SelectChangeEvent<string>) => {
    setLanguage(event.target.value as 'en' | 'vi');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        padding: { xs: 2, sm: 3 },
        position: 'relative',
      }}
    >
      {/* Language and Theme Controls */}
      <Box sx={{
        position: 'absolute',
        top: 16,
        right: 16,
        display: 'flex',
        alignItems: 'center',
      }}>
        {/* Language Selector */}
        <FormControl size="small" sx={{ minWidth: 80, mr: 1 }}>
          <Select
            value={language}
            onChange={handleLanguageChange}
            displayEmpty
            sx={{ 
              color: 'text.primary',
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 0, 0, 0.23)' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 0, 0, 0.5)' },
              '.MuiSvgIcon-root': { color: 'text.primary' }
            }}
          >
            <MenuItem value="en">EN</MenuItem>
            <MenuItem value="vi">VI</MenuItem>
          </Select>
        </FormControl>

        {/* Theme Toggle Button */}
        <Tooltip title={mode === 'dark' ? t('lightMode') : t('darkMode')}>
          <IconButton
            onClick={toggleTheme}
            sx={{
              color: 'text.primary',
            }}
            aria-label="toggle theme"
          >
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: { xs: 2, sm: 4 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Typography 
            component="h1" 
            variant="h4" 
            sx={{ 
              mb: { xs: 2, sm: 4 },
              fontSize: { xs: '1.5rem', sm: '2rem' },
              textAlign: 'center',
            }}
          >
            {t('shoesBusinessManagement')}
          </Typography>
          <Outlet />
        </Paper>
      </Container>
    </Box>
  );
};

export default AuthLayout; 