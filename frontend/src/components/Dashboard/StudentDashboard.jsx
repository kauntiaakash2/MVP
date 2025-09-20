import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Today as TodayIcon,
  School as SchoolIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { timetableAPI, handleAPIError } from '../../services/api';

const StudentDashboard = () => {
  const { currentUser } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [todaysClasses, setTodaysClasses] = useState([]);
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = ['09:00-10:00', '10:00-11:00', '11:30-12:30', '12:30-13:30', '14:30-15:30', '15:30-16:30'];
  
  useEffect(() => {
    fetchTimetable();
  }, [currentUser]);
  
  useEffect(() => {
    if (timetable.length > 0) {
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      const todayClasses = timetable.filter(entry => entry.day === today);
      setTodaysClasses(todayClasses);
    }
  }, [timetable]);
  
  const fetchTimetable = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await timetableAPI.getStudentTimetable(currentUser.uid);
      
      if (response.success) {
        setTimetable(response.timetable || []);
      } else {
        setError(response.message || 'Failed to fetch timetable');
      }
    } catch (err) {
      console.error('Timetable fetch error:', err);
      setError(handleAPIError(err));
    } finally {
      setLoading(false);
    }
  };
  
  const getTimetableEntry = (day, timeSlot) => {
    return timetable.find(entry => entry.day === day && entry.timeSlot === timeSlot);
  };
  
  const getSubjectColor = (subject) => {
    const colors = {
      'mathematics': 'primary',
      'physics': 'secondary',
      'chemistry': 'success',
      'biology': 'info',
      'english': 'warning',
      'history': 'error'
    };
    
    const key = subject?.toLowerCase() || 'default';
    return colors[key] || 'default';
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>Loading your timetable...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <ScheduleIcon color="primary" />
        Student Dashboard
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      
      <Grid container spacing={3}>
        {/* Today's Classes */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TodayIcon />
                Today's Classes
              </Typography>
              {todaysClasses.length > 0 ? (
                todaysClasses.map((cls, index) => (
                  <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {cls.subjectName}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {cls.timeSlot}
                    </Typography>
                    <Typography variant="body2">
                      Teacher: {cls.teacherName}
                    </Typography>
                    <Typography variant="body2">
                      Room: {cls.room}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No classes scheduled for today
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Weekly Overview */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Weekly Overview
              </Typography>
              <Grid container spacing={1}>
                {days.slice(0, 6).map((day, index) => {
                  const dayClasses = timetable.filter(entry => entry.day === day);
                  return (
                    <Grid item xs={2} key={day}>
                      <Paper sx={{ p: 1, textAlign: 'center', height: '120px', overflow: 'hidden' }}>
                        <Typography variant="caption" fontWeight="bold">
                          {day.substring(0, 3)}
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          {dayClasses.slice(0, 3).map((cls, i) => (
                            <Chip
                              key={i}
                              label={cls.subjectName?.substring(0, 6) || 'N/A'}
                              size="small"
                              color={getSubjectColor(cls.subjectName)}
                              sx={{ mb: 0.5, fontSize: '0.6rem', height: '20px' }}
                            />
                          ))}
                          {dayClasses.length > 3 && (
                            <Typography variant="caption" color="textSecondary">
                              +{dayClasses.length - 3}
                            </Typography>
                          )}
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Full Timetable */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Complete Timetable
            </Typography>
            {timetable.length > 0 ? (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Time</strong></TableCell>
                      {days.map(day => (
                        <TableCell key={day} align="center">
                          <strong>{day}</strong>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {timeSlots.map(timeSlot => (
                      <TableRow key={timeSlot}>
                        <TableCell component="th" scope="row">
                          <Typography variant="caption" fontWeight="bold">
                            {timeSlot}
                          </Typography>
                        </TableCell>
                        {days.map(day => {
                          const entry = getTimetableEntry(day, timeSlot);
                          return (
                            <TableCell key={`${day}-${timeSlot}`} align="center">
                              {entry ? (
                                <Box>
                                  <Chip
                                    label={entry.subjectName}
                                    color={getSubjectColor(entry.subjectName)}
                                    size="small"
                                    sx={{ mb: 0.5 }}
                                  />
                                  <Typography variant="caption" display="block">
                                    {entry.teacherName}
                                  </Typography>
                                  <Typography variant="caption" display="block" color="textSecondary">
                                    {entry.room}
                                  </Typography>
                                </Box>
                              ) : (
                                <Typography variant="caption" color="textSecondary">
                                  Free
                                </Typography>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">
                No timetable available. Please contact your administrator.
              </Alert>
            )}
          </Paper>
        </Grid>
        
        {/* Course Information */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SchoolIcon />
              Course Information
            </Typography>
            {timetable.length > 0 ? (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="primary">
                        {new Set(timetable.map(entry => entry.subjectName)).size}
                      </Typography>
                      <Typography variant="caption">
                        Total Subjects
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="secondary">
                        {timetable.length}
                      </Typography>
                      <Typography variant="caption">
                        Weekly Classes
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {new Set(timetable.map(entry => entry.teacherName)).size}
                      </Typography>
                      <Typography variant="caption">
                        Teachers
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        {Math.round(timetable.length / 6 * 10) / 10}
                      </Typography>
                      <Typography variant="caption">
                        Avg Classes/Day
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            ) : (
              <Typography variant="body2" color="textSecondary">
                Course information will be displayed once your timetable is available.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;