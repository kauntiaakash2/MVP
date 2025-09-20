import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  TextField,
  Button,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Fab,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Schedule as ScheduleIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Subject as SubjectIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { timetableAPI, handleAPIError } from '../../services/api';

const AuthorityDashboard = () => {
  const { currentUser } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form dialogs
  const [teacherDialog, setTeacherDialog] = useState(false);
  const [subjectDialog, setSubjectDialog] = useState(false);
  const [classDialog, setClassDialog] = useState(false);
  
  // Form states
  const [newTeacher, setNewTeacher] = useState({ id: '', name: '', subjects: [], email: '' });
  const [newSubject, setNewSubject] = useState({ id: '', name: '', classIds: [] });
  const [newClass, setNewClass] = useState({ id: '', name: '', capacity: '', room: '', branch: '', semester: '' });

  const handleAddTeacher = () => {
    if (!newTeacher.id || !newTeacher.name) {
      setError('Please fill in teacher ID and name');
      return;
    }
    
    const teacher = {
      ...newTeacher,
      id: newTeacher.id.toLowerCase().replace(/\s/g, '_'),
      subjects: newTeacher.subjects.split(',').map(s => s.trim()).filter(s => s)
    };
    
    setTeachers([...teachers, teacher]);
    setNewTeacher({ id: '', name: '', subjects: [], email: '' });
    setTeacherDialog(false);
    setSuccess('Teacher added successfully');
  };

  const handleAddSubject = () => {
    if (!newSubject.id || !newSubject.name) {
      setError('Please fill in subject ID and name');
      return;
    }
    
    const subject = {
      ...newSubject,
      id: newSubject.id.toLowerCase().replace(/\s/g, '_'),
      classIds: newSubject.classIds.split(',').map(s => s.trim()).filter(s => s)
    };
    
    setSubjects([...subjects, subject]);
    setNewSubject({ id: '', name: '', classIds: [] });
    setSubjectDialog(false);
    setSuccess('Subject added successfully');
  };

  const handleAddClass = () => {
    if (!newClass.id || !newClass.name) {
      setError('Please fill in class ID and name');
      return;
    }
    
    const classObj = {
      ...newClass,
      id: newClass.id.toLowerCase().replace(/\s/g, '_'),
      capacity: parseInt(newClass.capacity) || 30
    };
    
    setClasses([...classes, classObj]);
    setNewClass({ id: '', name: '', capacity: '', room: '', branch: '', semester: '' });
    setClassDialog(false);
    setSuccess('Class added successfully');
  };

  const removeTeacher = (index) => {
    setTeachers(teachers.filter((_, i) => i !== index));
  };

  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const removeClass = (index) => {
    setClasses(classes.filter((_, i) => i !== index));
  };

  const handleGenerateTimetable = async () => {
    if (teachers.length === 0 || subjects.length === 0 || classes.length === 0) {
      setError('Please add at least one teacher, subject, and class before generating timetable');
      return;
    }

    try {
      setGenerating(true);
      setError('');
      
      const response = await timetableAPI.generate({
        teachers,
        subjects,
        classes,
        constraints: {
          hoursPerSubject: 4,
          maxHoursPerDay: 6
        }
      });

      if (response.success) {
        setGenerationResult(response);
        setSuccess(`Timetable generated successfully! Created ${response.totalEntries} entries with ${response.conflicts} conflicts.`);
      } else {
        setError(response.message || 'Failed to generate timetable');
      }
    } catch (error) {
      console.error('Timetable generation error:', error);
      setError(handleAPIError(error));
    } finally {
      setGenerating(false);
    }
  };

  // Clear alerts after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <ScheduleIcon color="primary" />
        Authority Dashboard
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* Teachers Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px', overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon />
                Teachers ({teachers.length})
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => setTeacherDialog(true)}
              >
                Add
              </Button>
            </Box>
            {teachers.map((teacher, index) => (
              <Card key={index} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2">{teacher.name}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    ID: {teacher.id}
                  </Typography>
                  {teacher.subjects.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      {teacher.subjects.map((subject, i) => (
                        <Chip key={i} label={subject} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ p: 1, pt: 0 }}>
                  <IconButton size="small" color="error" onClick={() => removeTeacher(index)}>
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            ))}
          </Paper>
        </Grid>

        {/* Subjects Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px', overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SubjectIcon />
                Subjects ({subjects.length})
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => setSubjectDialog(true)}
              >
                Add
              </Button>
            </Box>
            {subjects.map((subject, index) => (
              <Card key={index} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2">{subject.name}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    ID: {subject.id}
                  </Typography>
                  {subject.classIds.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      {subject.classIds.map((classId, i) => (
                        <Chip key={i} label={classId} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ p: 1, pt: 0 }}>
                  <IconButton size="small" color="error" onClick={() => removeSubject(index)}>
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            ))}
          </Paper>
        </Grid>

        {/* Classes Section */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px', overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SchoolIcon />
                Classes ({classes.length})
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => setClassDialog(true)}
              >
                Add
              </Button>
            </Box>
            {classes.map((cls, index) => (
              <Card key={index} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2">{cls.name}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    ID: {cls.id} | Capacity: {cls.capacity}
                  </Typography>
                  {cls.room && (
                    <Typography variant="caption" display="block" color="textSecondary">
                      Room: {cls.room}
                    </Typography>
                  )}
                </CardContent>
                <CardActions sx={{ p: 1, pt: 0 }}>
                  <IconButton size="small" color="error" onClick={() => removeClass(index)}>
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            ))}
          </Paper>
        </Grid>

        {/* Generate Timetable Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Generate Timetable
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Click the button below to generate a timetable using the greedy algorithm based on the teachers, subjects, and classes you've added.
            </Typography>
            
            {generating && <LinearProgress sx={{ mb: 2 }} />}
            
            <Button
              variant="contained"
              size="large"
              startIcon={<ScheduleIcon />}
              onClick={handleGenerateTimetable}
              disabled={generating || teachers.length === 0 || subjects.length === 0 || classes.length === 0}
              sx={{ mr: 2 }}
            >
              {generating ? 'Generating...' : 'Generate Timetable'}
            </Button>

            {generationResult && (
              <Box sx={{ mt: 3 }}>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Generation Results
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="primary">
                        {generationResult.totalEntries}
                      </Typography>
                      <Typography variant="caption">
                        Total Entries
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color={generationResult.conflicts > 0 ? "error" : "success"}>
                        {generationResult.conflicts}
                      </Typography>
                      <Typography variant="caption">
                        Conflicts
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        {teachers.length}
                      </Typography>
                      <Typography variant="caption">
                        Teachers
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="secondary">
                        {classes.length}
                      </Typography>
                      <Typography variant="caption">
                        Classes
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Add Teacher Dialog */}
      <Dialog open={teacherDialog} onClose={() => setTeacherDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Teacher</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Teacher ID"
            fullWidth
            variant="outlined"
            value={newTeacher.id}
            onChange={(e) => setNewTeacher({ ...newTeacher, id: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Teacher Name"
            fullWidth
            variant="outlined"
            value={newTeacher.name}
            onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Email"
            fullWidth
            variant="outlined"
            type="email"
            value={newTeacher.email}
            onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Subjects (comma-separated)"
            fullWidth
            variant="outlined"
            value={newTeacher.subjects}
            onChange={(e) => setNewTeacher({ ...newTeacher, subjects: e.target.value })}
            helperText="Enter subjects separated by commas, e.g., Math, Physics, Chemistry"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTeacherDialog(false)}>Cancel</Button>
          <Button onClick={handleAddTeacher} variant="contained">Add Teacher</Button>
        </DialogActions>
      </Dialog>

      {/* Add Subject Dialog */}
      <Dialog open={subjectDialog} onClose={() => setSubjectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Subject</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Subject ID"
            fullWidth
            variant="outlined"
            value={newSubject.id}
            onChange={(e) => setNewSubject({ ...newSubject, id: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Subject Name"
            fullWidth
            variant="outlined"
            value={newSubject.name}
            onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Assigned Classes (comma-separated)"
            fullWidth
            variant="outlined"
            value={newSubject.classIds}
            onChange={(e) => setNewSubject({ ...newSubject, classIds: e.target.value })}
            helperText="Enter class IDs separated by commas, or leave empty for all classes"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubjectDialog(false)}>Cancel</Button>
          <Button onClick={handleAddSubject} variant="contained">Add Subject</Button>
        </DialogActions>
      </Dialog>

      {/* Add Class Dialog */}
      <Dialog open={classDialog} onClose={() => setClassDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Class</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Class ID"
            fullWidth
            variant="outlined"
            value={newClass.id}
            onChange={(e) => setNewClass({ ...newClass, id: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Class Name"
            fullWidth
            variant="outlined"
            value={newClass.name}
            onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Capacity"
            fullWidth
            variant="outlined"
            type="number"
            value={newClass.capacity}
            onChange={(e) => setNewClass({ ...newClass, capacity: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Room"
            fullWidth
            variant="outlined"
            value={newClass.room}
            onChange={(e) => setNewClass({ ...newClass, room: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Branch"
            fullWidth
            variant="outlined"
            value={newClass.branch}
            onChange={(e) => setNewClass({ ...newClass, branch: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Semester"
            fullWidth
            variant="outlined"
            value={newClass.semester}
            onChange={(e) => setNewClass({ ...newClass, semester: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClassDialog(false)}>Cancel</Button>
          <Button onClick={handleAddClass} variant="contained">Add Class</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AuthorityDashboard;