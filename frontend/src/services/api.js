// API Service for Django Backend
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('access_token');

// Login API
export const loginUser = async (username, password) => {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/auth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    if (data.access) {
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      return data;
    }
    throw new Error(data.detail || 'Login failed');
  } catch (error) {
    throw error;
  }
};

// Logout
export const logoutUser = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

// Get current user
export const getCurrentUser = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/me/`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return await response.json();
  } catch (error) {
    throw error;
  }
};

// Generic API call
export const apiCall = async (endpoint, method = 'GET', body = null) => {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    }
  };

  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  return await response.json();
};

export default { loginUser, logoutUser, getCurrentUser, apiCall };
