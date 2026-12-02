import axios from 'axios';
import {
  normalizeApiBaseUrl,
  normalizeRequestPath,
  classifyApiError
} from '../utils/apiUrl.js';

const resolveApiBaseUrl = () => {
  const configured =
    import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_API_URL || '';
  return normalizeApiBaseUrl(configured, Boolean(import.meta.env?.PROD));
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: prevent accidental `/api/api/...` duplication
api.interceptors.request.use((config) => {
  if (config.url) {
    config.url = normalizeRequestPath(config.url, api.defaults.baseURL || '');
  }
  return config;
});

// Response interceptor: structured error classification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { errorType, message } = classifyApiError(error);

    return Promise.reject({
      ...error,
      errorType,
      customMessage: message,
      status: error.response?.status,
      errors: error.response?.data?.errors || [],
    });
  }
);

export default api;
