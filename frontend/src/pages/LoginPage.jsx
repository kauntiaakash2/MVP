import React, { useState } from 'react';
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Link,
  CircularProgress,
  Avatar,
  Fade,
  Slide,
  useTheme,
  alpha,
  FormControlLabel,
  Checkbox,
  IconButton
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Visibility,
  VisibilityOff,
  School as SchoolIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/firebase';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../utils/validators';
import { authAPI, handleAPIError } from '../services/api';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const theme = useTheme();

  // Redirect if already logged in
  React.useEffect(() => {
    if (currentUser) {
      // Will be handled by role-based routing in AuthContext
      return;
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      // First, authenticate with Firebase
      const userCredential = await loginUser(email, password);
      const token = await userCredential.user.getIdToken();
      
      try {
        // Try to verify with backend and get user role
        const response = await authAPI.login(token);
        
        if (response.success && response.user) {
          // Navigate based on user role
          const { role } = response.user;
          switch (role) {
            case 'student':
              navigate('/student');
              break;
            case 'teacher':
              navigate('/teacher');
              break;
            case 'authority':
            case 'admin':
              navigate('/admin');
              break;
            default:
              navigate('/');
          }
        } else {
          setError('User profile not found. Please complete your registration.');
        }
      } catch (apiError) {
        // If backend call fails, still allow login but show message
        console.warn('Backend verification failed:', apiError);
        setError('Unable to verify user profile. Please ensure your account is properly set up.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(handleAPIError(error) || 'Failed to log in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="lg">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.1)} 0%, ${alpha(theme.palette.secondary.light, 0.1)} 100%)`,
          py: 4
        }}
      >
        <Fade in timeout={800}>
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              maxWidth: '900px',
              borderRadius: 3,
              overflow: 'hidden',
              boxShadow: theme.shadows[20],
              flexDirection: { xs: 'column', md: 'row' },
            }}
          >
            {/* Left Side - Branding */}
            <Slide direction="right" in timeout={600}>
              <Box
                sx={{
                  flex: 1,
                  background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                  color: 'white',
                  p: { xs: 4, md: 6 },
                  display: { xs: 'none', md: 'flex' },
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                  }
                }}
              >
                <Box sx={{ position: 'relative', zIndex: 1 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      mb: 3,
                      mx: 'auto'
                    }}
                  >
                    <ScheduleIcon sx={{ fontSize: 40 }} />
                  </Avatar>
                  <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
                    Smart Classroom
                  </Typography>
                  <Typography variant="h5" component="h2" sx={{ opacity: 0.9, mb: 3 }}>
                    Timetable Scheduler
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.8, lineHeight: 1.6 }}>
                    Streamline your academic scheduling with our intelligent timetable management system. 
                    Designed for students, teachers, and administrators.
                  </Typography>
                  
                  {/* Feature Icons */}
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mt: 4 }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', mb: 1, mx: 'auto' }}>
                        <PersonIcon />
                      </Avatar>
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>Students</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', mb: 1, mx: 'auto' }}>
                        <SchoolIcon />
                      </Avatar>
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>Teachers</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.15)', mb: 1, mx: 'auto' }}>
                        <ScheduleIcon />
                      </Avatar>
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>Admins</Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Slide>

            {/* Right Side - Login Form */}
            <Slide direction="left" in timeout={600}>
              <Paper
                elevation={0}
                sx={{
                  flex: 1,
                  p: { xs: 4, md: 6 },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  bgcolor: 'background.paper',
                  minHeight: { xs: '100vh', md: '600px' }
                }}
              >
                {/* Mobile Header */}
                <Box sx={{ mb: 4, textAlign: 'center', display: { xs: 'block', md: 'none' } }}>
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: theme.palette.primary.main,
                      mb: 2,
                      mx: 'auto'
                    }}
                  >
                    <ScheduleIcon sx={{ fontSize: 30 }} />
                  </Avatar>
                  <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
                    Smart Classroom
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Timetable Scheduler
                  </Typography>
                </Box>

                {/* Desktop Header */}
                <Box sx={{ mb: 4, textAlign: 'center', display: { xs: 'none', md: 'block' } }}>
                  <Typography component="h1" variant="h4" fontWeight="bold" color="primary" gutterBottom>
                    Welcome Back
                  </Typography>
                  <Typography variant="body1" color="textSecondary">
                    Sign in to your account to continue
                  </Typography>
                </Box>

                {error && (
                  <Fade in>
                    <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                      {error}
                    </Alert>
                  </Fade>
                )}

                <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    id="email"
                    label="Email Address"
                    name="email"
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    variant="outlined"
                    sx={{
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: theme.shadows[4]
                        }
                      }
                    }}
                  />
                  
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    variant="outlined"
                    sx={{
                      mb: 3,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: theme.shadows[4]
                        }
                      }
                    }}
                    InputProps={{
                      endAdornment: (
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          disabled={loading}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      ),
                    }}
                  />

                  {/* Remember Me & Forgot Password */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          disabled={loading}
                          color="primary"
                        />
                      }
                      label="Remember me"
                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.875rem' } }}
                    />
                    <Link
                      href="#"
                      variant="body2"
                      sx={{
                        textDecoration: 'none',
                        color: theme.palette.primary.main,
                        fontSize: '0.875rem',
                        '&:hover': {
                          textDecoration: 'underline'
                        }
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        // Add forgot password functionality here
                        alert('Forgot password functionality would be implemented here');
                      }}
                    >
                      Forgot password?
                    </Link>
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{
                      mt: 2,
                      mb: 3,
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 'bold',
                      fontSize: '1.1rem',
                      background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: theme.shadows[8],
                        background: `linear-gradient(45deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`
                      },
                      '&:disabled': {
                        transform: 'none',
                        boxShadow: 'none'
                      }
                    }}
                  >
                    {loading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={20} color="inherit" />
                        <span>Signing in...</span>
                      </Box>
                    ) : (
                      'Sign In'
                    )}
                  </Button>

                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Don't have an account?
                    </Typography>
                    <Link 
                      component={RouterLink} 
                      to="/signup" 
                      variant="body2"
                      sx={{
                        fontWeight: 'bold',
                        textDecoration: 'none',
                        color: theme.palette.primary.main,
                        '&:hover': {
                          textDecoration: 'underline'
                        }
                      }}
                    >
                      Create Account
                    </Link>
                  </Box>
                </Box>

                {/* Footer */}
                <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
                  <Typography variant="caption" color="textSecondary">
                    Secure • Reliable • Intelligent
                  </Typography>
                </Box>
              </Paper>
            </Slide>
          </Box>
        </Fade>
      </Box>
    </Container>
  );
};

export default LoginPage;