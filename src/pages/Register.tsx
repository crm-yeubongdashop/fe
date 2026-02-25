import { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { 
  TextField, 
  Button, 
  Typography, 
  Box, 
  Link, 
  Alert, 
  Grid, 
  Divider, 
  Paper,
  InputAdornment
} from '@mui/material';
import { 
  Email as EmailIcon, 
  Phone as PhoneIcon,
  Info as InfoIcon 
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useLanguage } from '../contexts/languageUtils';
import useAuth from '../hooks/useAuth';

const Register = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Use our custom auth hook
  const { isAuthenticated, isLoading, error, register, clearError } = useAuth();
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);
  
  // Update error message when Redux error changes
  useEffect(() => {
    if (error) {
      setErrorMessage(error);
    }
  }, [error]);
  
  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const formik = useFormik({
    initialValues: {
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email(t('invalidEmail'))
        .test(
          'at-least-one',
          t('emailOrPhoneRequired'),
          function (value) {
            return Boolean(value) || Boolean(this.parent.phone);
          }
        ),
      phone: Yup.string()
        .test(
          'at-least-one',
          t('emailOrPhoneRequired'),
          function (value) {
            return Boolean(value) || Boolean(this.parent.email);
          }
        ),
      password: Yup.string()
        .min(8, t('passwordMinLength'))
        .required(t('passwordRequired')),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], t('passwordsMustMatch'))
        .required(t('confirmPasswordRequired')),
    }),
    onSubmit: async (values) => {
      setErrorMessage(null);
      
      // Extract only the data we need to send to the API
      const { email, phone, password } = values;
      const registerData = { email, phone, password };
      
      const result = await register(registerData);
      
      if (result.success) {
        // Redirect to login page after successful registration
        navigate('/login', { state: { message: t('registrationSuccessful') } });
      } else if (result.error) {
        setErrorMessage(result.error);
      }
    },
  });

  // Check if either email or phone has a value
  const hasEmailOrPhone = Boolean(formik.values.email) || Boolean(formik.values.phone);

  return (
    <Box component="form" onSubmit={formik.handleSubmit} sx={{ width: '100%' }}>
      <Typography component="h2" variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
        {t('createAccount')}
      </Typography>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <InfoIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
          {t('emailOrPhoneRequired')}
        </Typography>
      </Alert>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            id="email"
            name="email"
            label={t('emailAddress')}
            autoComplete="email"
            value={formik.values.email}
            onChange={(e) => {
              formik.handleChange(e);
              // If user enters email, clear phone field
              if (e.target.value && formik.values.phone) {
                formik.setFieldValue('phone', '');
              }
            }}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={
              (formik.touched.email && formik.errors.email) || 
              (formik.values.phone ? t('emailNotRequired') : '')
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon color={formik.values.phone ? "disabled" : "primary"} />
                </InputAdornment>
              ),
            }}
            InputLabelProps={{
              shrink: true,
            }}
            disabled={Boolean(formik.values.phone)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderColor: formik.values.email ? 'primary.main' : 'inherit',
              }
            }}
          />
        </Grid>
        
        <Grid item xs={12} sx={{ textAlign: 'center' }}>
          <Paper 
            elevation={0} 
            sx={{ 
              display: 'inline-block', 
              px: 2, 
              py: 0.5, 
              bgcolor: 'background.default',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1
            }}
          >
            <Typography variant="body2" fontWeight="bold" color="text.secondary">
              {t('or')}
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            id="phone"
            name="phone"
            label={t('phoneNumber')}
            autoComplete="tel"
            value={formik.values.phone}
            onChange={(e) => {
              formik.handleChange(e);
              // If user enters phone, clear email field
              if (e.target.value && formik.values.email) {
                formik.setFieldValue('email', '');
              }
            }}
            onBlur={formik.handleBlur}
            error={formik.touched.phone && Boolean(formik.errors.phone)}
            helperText={
              (formik.touched.phone && formik.errors.phone) || 
              (formik.values.email ? t('phoneNotRequired') : '')
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneIcon color={formik.values.email ? "disabled" : "primary"} />
                </InputAdornment>
              ),
            }}
            InputLabelProps={{
              shrink: true,
            }}
            disabled={Boolean(formik.values.email)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderColor: formik.values.phone ? 'primary.main' : 'inherit',
              }
            }}
          />
        </Grid>
        
        <Grid item xs={12} sx={{ mt: 1 }}>
          <Divider />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            name="password"
            label={t('password')}
            type="password"
            id="password"
            autoComplete="new-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
            InputLabelProps={{
              shrink: true,
            }}
            required
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            name="confirmPassword"
            label={t('confirmPassword')}
            type="password"
            id="confirmPassword"
            autoComplete="new-password"
            value={formik.values.confirmPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
            helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
            InputLabelProps={{
              shrink: true,
            }}
            required
          />
        </Grid>
      </Grid>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{ mt: 3, mb: 2, py: 1.5 }}
        disabled={isLoading || !hasEmailOrPhone}
      >
        {isLoading ? t('signingUp') : t('signUp')}
      </Button>

      <Box sx={{ textAlign: 'center' }}>
        <Link component={RouterLink} to="/login" variant="body2">
          {t('alreadyHaveAccount')}
        </Link>
      </Box>
    </Box>
  );
};

export default Register; 