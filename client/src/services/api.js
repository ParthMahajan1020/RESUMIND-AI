import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred. Please try again.';

    if (error.response) {
      // Backend returned an error response
      message = error.response.data?.message || message;
    } else if (error.request) {
      // Network error or backend offline
      message = 'Unable to connect to the server. Please check your connection.';
    } else {
      message = error.message;
    }

    return Promise.reject({
      ...error,
      customMessage: message,
      status: error.response?.status,
      errors: error.response?.data?.errors || [],
    });
  }
);

export default api;
