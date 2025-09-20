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
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Today as TodayIcon,
  Class as ClassIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { timetableAPI, handleAPIError } from '../../services/api';

const TeacherDashboard = () => {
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
      
      const response = await timetableAPI.getTeacherTimetable(currentUser.uid);
      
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
  
  const getClassColor = (className) => {
    const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'error'];
    const hash = className?.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0) || 0;
    return colors[Math.abs(hash) % colors.length];
  };
  
  const getUniqueClasses = () => {
    const classes = new Set();
    timetable.forEach(entry => {
      classes.add(entry.className);
    });
    return Array.from(classes);
  };
  
  const getUniqueSubjects = () => {
    const subjects = new Set();
    timetable.forEach(entry => {
      subjects.add(entry.subjectName);
    });
    return Array.from(subjects);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>Loading your schedule...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <PersonIcon color="primary" />
        Teacher Dashboard
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      
      <Grid container spacing={3}>
        {/* Today's Classes */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TodayIcon />
                Today's Schedule
              </Typography>
              {todaysClasses.length > 0 ? (
                <List dense>
                  {todaysClasses.map((cls, index) => (
                    <React.Fragment key={index}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip
                                label={cls.timeSlot}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                              <Typography variant="subtitle2">
                                {cls.subjectName}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                Class: {cls.className}
                              </Typography>
                              <Typography variant="caption" display="block">
                                Room: {cls.room}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < todaysClasses.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No classes scheduled for today
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Teaching Overview */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Teaching Overview
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">
                      {timetable.length}
                    </Typography>
                    <Typography variant="caption">
                      Weekly Classes
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary">
                      {getUniqueSubjects().length}
                    </Typography>
                    <Typography variant="caption">
                      Subjects
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      {getUniqueClasses().length}
                    </Typography>
                    <Typography variant="caption">
                      Classes
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="info.main">
                      {Math.round(timetable.length / 6 * 10) / 10}
                    </Typography>
                    <Typography variant="caption">
                      Avg/Day
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Assigned Classes */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ClassIcon />
              Assigned Classes
            </Typography>
            {getUniqueClasses().length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {getUniqueClasses().map((className, index) => {
                  const classCount = timetable.filter(entry => entry.className === className).length;
                  return (
                    <Chip
                      key={index}
                      label={`${className} (${classCount})`}
                      color={getClassColor(className)}
                      variant="outlined"
                      sx={{ mb: 1 }}
                    />
                  );
                })}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary">
                No classes assigned
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Subjects Teaching */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssignmentIcon />
              Subjects Teaching
            </Typography>
            {getUniqueSubjects().length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {getUniqueSubjects().map((subject, index) => {
                  const subjectCount = timetable.filter(entry => entry.subjectName === subject).length;
                  return (
                    <Chip
                      key={index}
                      label={`${subject} (${subjectCount})`}
                      color="primary"
                      sx={{ mb: 1 }}
                    />
                  );
                })}
              </Box>
            ) : (
              <Typography variant="body2" color="textSecondary">
                No subjects assigned
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Weekly Schedule */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ScheduleIcon />
              Weekly Teaching Schedule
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
                                    color={getClassColor(entry.className)}
                                    size="small"
                                    sx={{ mb: 0.5 }}
                                  />
                                  <Typography variant="caption" display="block">
                                    {entry.className}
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
                No teaching schedule available. Please contact the administrator.
              </Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default TeacherDashboard;