import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Avatar,
  Fade,
  Slide,
  useTheme,
  alpha,
  IconButton,
  Card,
  CardContent,
  Grid,
  Chip,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  Visibility,
  VisibilityOff,
  School as SchoolIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Schedule as ScheduleIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/firebase';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase-config';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    // Student fields
    rollNumber: '',
    batch: '',
    branch: '',
    semester: '',
    // Teacher/Authority fields
    employeeId: '',
    department: '',
    specialization: ''
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const theme = useTheme();

  const steps = ['Choose Role', 'Basic Info', 'Additional Details'];

  useEffect(() => {
    if (currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    if (error) setError('');
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student': return <PersonIcon />;
      case 'teacher': return <SchoolIcon />;
      case 'authority': return <AdminIcon />;
      default: return <PersonIcon />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'student': return 'primary';
      case 'teacher': return 'secondary';
      case 'authority': return 'error';
      default: return 'primary';
    }
  };

  const validateStep = (step) => {
    switch (step) {
      case 0:
        return formData.role !== '';
      case 1:
        return formData.name.trim() !== '' && 
               validateEmail(formData.email) && 
               validatePassword(formData.password) && 
               formData.password === formData.confirmPassword;
      case 2:
        if (formData.role === 'student') {
          return formData.rollNumber.trim() !== '' && 
                 formData.batch.trim() !== '' && 
                 formData.branch.trim() !== '';
        } else if (formData.role === 'teacher' || formData.role === 'authority') {
          return formData.employeeId.trim() !== '' && 
                 formData.department.trim() !== '';
        }
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (activeStep === 1) {
      // Validate passwords match on step 1
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (!validatePassword(formData.password)) {
        setError('Password must be at least 6 characters long');
        return;
      }
    }
    
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
      setError('');
    } else {
      setError('Please fill in all required fields');
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setError('');
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Create user account
      const user = await registerUser(formData.email, formData.password, formData.role);
      
      // Create user profile
      const userProfile = {
        uid: user.uid,
        name: formData.name.trim(),
        email: formData.email,
        role: formData.role,
        createdAt: new Date().toISOString()
      };

      // Add role-specific fields
      if (formData.role === 'student') {
        userProfile.rollNumber = formData.rollNumber.trim();
        userProfile.batch = formData.batch.trim();
        userProfile.branch = formData.branch.trim();
        userProfile.semester = formData.semester || '1';
        userProfile.classId = `${formData.branch}_${formData.batch}_a`.toLowerCase().replace(/[^a-z0-9]/g, '_');
      } else {
        userProfile.employeeId = formData.employeeId.trim();
        userProfile.department = formData.department.trim();
        if (formData.specialization) {
          userProfile.specialization = formData.specialization.trim();
        }
      }

      // Save to Firestore
      await setDoc(doc(db, 'users', user.uid), userProfile);
      
      // Navigate to appropriate dashboard
      switch (formData.role) {
        case 'student':
          navigate('/student');
          break;
        case 'teacher':
          navigate('/teacher');
          break;
        case 'authority':
          navigate('/admin');
          break;
        default:
          navigate('/');
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError(error.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" gutterBottom color="primary">
              Choose Your Role
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
              Select your role in the Smart Classroom system
            </Typography>
            
            <Grid container spacing={2}>
              {[
                { value: 'student', label: 'Student', icon: PersonIcon, desc: 'View your class timetable and schedule' },
                { value: 'teacher', label: 'Teacher', icon: SchoolIcon, desc: 'Manage your teaching schedule and classes' },
                { value: 'authority', label: 'Administrator', icon: AdminIcon, desc: 'Generate and manage all timetables' }
              ].map((role) => (
                <Grid item xs={12} key={role.value}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      border: formData.role === role.value ? 2 : 1,
                      borderColor: formData.role === role.value ? `${getRoleColor(role.value)}.main` : 'divider',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: theme.shadows[4]
                      }
                    }}
                    onClick={() => setFormData(prev => ({ ...prev, role: role.value }))}
                  >
                    <CardContent sx={{ display: 'flex', alignItems: 'center', py: 2 }}>
                      <Avatar
                        sx={{ 
                          bgcolor: formData.role === role.value ? `${getRoleColor(role.value)}.main` : 'grey.300',
                          mr: 2,
                          transition: 'all 0.2s'
                        }}
                      >
                        <role.icon />
                      </Avatar>
                      <Box sx={{ flexGrow: 1, textAlign: 'left' }}>
                        <Typography variant="h6" color={formData.role === role.value ? `${getRoleColor(role.value)}.main` : 'textPrimary'}>
                          {role.label}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {role.desc}
                        </Typography>
                      </Box>
                      {formData.role === role.value && (
                        <Chip 
                          label="Selected" 
                          color={getRoleColor(role.value)} 
                          size="small" 
                        />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom color="primary" textAlign="center">
              Basic Information
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3, textAlign: 'center' }}>
              Please provide your basic account details
            </Typography>
            
            <TextField
              required
              fullWidth
              label="Full Name"
              value={formData.name}
              onChange={handleInputChange('name')}
              sx={{ mb: 2 }}
              disabled={loading}
            />
            
            <TextField
              required
              fullWidth
              type="email"
              label="Email Address"
              value={formData.email}
              onChange={handleInputChange('email')}
              sx={{ mb: 2 }}
              disabled={loading}
            />
            
            <TextField
              required
              fullWidth
              type={showPassword ? 'text' : 'password'}
              label="Password"
              value={formData.password}
              onChange={handleInputChange('password')}
              sx={{ mb: 2 }}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                ),
              }}
            />
            
            <TextField
              required
              fullWidth
              type={showConfirmPassword ? 'text' : 'password'}
              label="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                ),
              }}
            />
          </Box>
        );

      case 2:
        return (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" gutterBottom color="primary" textAlign="center">
              {formData.role === 'student' ? 'Student Details' : 
               formData.role === 'teacher' ? 'Teacher Details' : 'Administrator Details'}
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3, textAlign: 'center' }}>
              Complete your profile with role-specific information
            </Typography>
            
            {formData.role === 'student' ? (
              <>
                <TextField
                  required
                  fullWidth
                  label="Roll Number"
                  value={formData.rollNumber}
                  onChange={handleInputChange('rollNumber')}
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
                <TextField
                  required
                  fullWidth
                  label="Branch/Course"
                  value={formData.branch}
                  onChange={handleInputChange('branch')}
                  placeholder="e.g., Computer Science, Electronics"
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
                <TextField
                  required
                  fullWidth
                  label="Batch/Year"
                  value={formData.batch}
                  onChange={handleInputChange('batch')}
                  placeholder="e.g., 2024, 2023"
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Semester</InputLabel>
                  <Select
                    value={formData.semester}
                    onChange={handleInputChange('semester')}
                    label="Semester"
                    disabled={loading}
                  >
                    {[1,2,3,4,5,6,7,8].map(sem => (
                      <MenuItem key={sem} value={sem.toString()}>{sem}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </>
            ) : (
              <>
                <TextField
                  required
                  fullWidth
                  label="Employee ID"
                  value={formData.employeeId}
                  onChange={handleInputChange('employeeId')}
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
                <TextField
                  required
                  fullWidth
                  label="Department"
                  value={formData.department}
                  onChange={handleInputChange('department')}
                  placeholder="e.g., Computer Science, Mathematics"
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
                <TextField
                  fullWidth
                  label="Specialization (Optional)"
                  value={formData.specialization}
                  onChange={handleInputChange('specialization')}
                  placeholder="e.g., Machine Learning, Database Systems"
                  sx={{ mb: 2 }}
                  disabled={loading}
                />
              </>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container component="main" maxWidth="md">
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
        <Fade in timeout={600}>
          <Paper
            elevation={10}
            sx={{
              width: '100%',
              maxWidth: '600px',
              borderRadius: 3,
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <Box
              sx={{
                background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                color: 'white',
                p: 4,
                textAlign: 'center'
              }}
            >
              <Avatar
                sx={{
                  width: 60,
                  height: 60,
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  mb: 2,
                  mx: 'auto'
                }}
              >
                <PersonAddIcon sx={{ fontSize: 30 }} />
              </Avatar>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Join Smart Classroom
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Create your account to access the timetable system
              </Typography>
            </Box>

            {/* Content */}
            <Box sx={{ p: 4 }}>
              {/* Stepper */}
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {error && (
                <Fade in>
                  <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                    {error}
                  </Alert>
                </Fade>
              )}

              {/* Step Content */}
              <Box sx={{ minHeight: '300px' }}>
                {renderStepContent(activeStep)}
              </Box>

              {/* Navigation Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0 || loading}
                  startIcon={<ArrowBackIcon />}
                  sx={{ minWidth: '100px' }}
                >
                  Back
                </Button>
                
                {activeStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading || !validateStep(activeStep)}
                    sx={{
                      minWidth: '120px',
                      background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    variant="contained"
                    disabled={loading || !validateStep(activeStep)}
                    endIcon={<ArrowForwardIcon />}
                    sx={{ minWidth: '100px' }}
                  >
                    Next
                  </Button>
                )}
              </Box>

              {/* Login Link */}
              <Box sx={{ textAlign: 'center', mt: 3, pt: 3, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Already have an account?
                </Typography>
                <Link
                  component={RouterLink}
                  to="/login"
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
                  Sign In Here
                </Link>
              </Box>
            </Box>
          </Paper>
        </Fade>
      </Box>
    </Container>
  );
};

export default SignupPage;