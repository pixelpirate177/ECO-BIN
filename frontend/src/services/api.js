import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token to requests if it exists in local storage
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecobin-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Interceptor to handle unauthenticated (401) responses
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('API returned 401 Unauthorized. Clearing local token.');
      localStorage.removeItem('ecobin-token');
      // Let AuthContext or page handle redirection or state resets
    }
    return Promise.reject(error);
  }
);

export default API;
