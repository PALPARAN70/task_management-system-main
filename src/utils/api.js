const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('access_token');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    if (response.status === 401) {
      // Token expired, redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/';
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

// Auth API functions
export const authAPI = {
  login: async (username, password) => {
    const response = await apiRequest('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    // Store tokens
    localStorage.setItem('access_token', response.access);
    localStorage.setItem('refresh_token', response.refresh);
    
    return response;
  },

  register: async (userData) => {
    const response = await apiRequest('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Store tokens
    localStorage.setItem('access_token', response.access);
    localStorage.setItem('refresh_token', response.refresh);
    
    return response;
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await apiRequest('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: refreshToken }),
      });
    }
    
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  getProfile: () => apiRequest('/auth/profile/'),
};

// Tasks API functions
export const tasksAPI = {
  getTasks: () => apiRequest('/tasks/'),
  
  createTask: (taskData) => apiRequest('/tasks/', {
    method: 'POST',
    body: JSON.stringify(taskData),
  }),
  
  updateTask: (id, taskData) => apiRequest(`/tasks/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  }),
  
  updateTaskStatus: (id, status) => apiRequest(`/tasks/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }),
  
  deleteTask: (id) => apiRequest(`/tasks/${id}/`, {
    method: 'DELETE',
  }),
};