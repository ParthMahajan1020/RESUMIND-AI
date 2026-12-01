import axios from 'axios';

const resolveApiBaseUrl = () => {
  const configured =
    import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_API_URL;
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return import.meta.env?.PROD ? '/api' : 'http://localhost:5000/api';
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred. Please try again.';

    if (error.response) {
      message = error.response.data?.message || message;
    } else if (error.request) {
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
