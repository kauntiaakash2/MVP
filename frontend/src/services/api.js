import axios from 'axios';
import { auth } from '../firebase-config';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: async (token) => {
    const response = await api.post('/auth/login', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },
  
  verify: async () => {
    const response = await api.post('/auth/verify');
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  }
};

// Timetable API calls
export const timetableAPI = {
  generate: async (timetableData) => {
    const response = await api.post('/timetable/generate', timetableData);
    return response.data;
  },
  
  getStudentTimetable: async (studentId) => {
    const response = await api.get(`/timetable/student/${studentId}`);
    return response.data;
  },
  
  getTeacherTimetable: async (teacherId) => {
    const response = await api.get(`/timetable/teacher/${teacherId}`);
    return response.data;
  },
  
  getAllTimetables: async (timetableId = null) => {
    const url = timetableId ? `/timetable/all?timetableId=${timetableId}` : '/timetable/all';
    const response = await api.get(url);
    return response.data;
  },
  
  updateEntry: async (entryId, updateData) => {
    const response = await api.put(`/timetable/${entryId}`, updateData);
    return response.data;
  },
  
  deleteEntry: async (entryId) => {
    const response = await api.delete(`/timetable/${entryId}`);
    return response.data;
  },
  
  getMetadata: async () => {
    const response = await api.get('/timetable/metadata');
    return response.data;
  }
};

// Helper function to handle API errors
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data.message || 'Server error occurred';
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error - please check your connection';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

export default api;