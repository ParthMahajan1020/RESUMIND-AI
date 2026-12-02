/**
 * Normalize the API base URL so that:
 * - Trailing slashes are stripped
 * - `/api` suffix is guaranteed when a host URL is provided (without duplicating `/api/api`)
 * - Production builds never fall back to localhost
 */
export const normalizeApiBaseUrl = (rawUrl = '', isProd = false) => {
  const cleaned = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (cleaned) {
    return /\/api$/i.test(cleaned) ? cleaned : `${cleaned}/api`;
  }
  return isProd ? '/api' : 'http://localhost:5000/api';
};

/**
 * Prevent accidental `/api/api/...` duplication when baseURL already ends with `/api`
 */
export const normalizeRequestPath = (url = '', baseUrl = '') => {
  if (!url) return url;
  if (/\/api$/i.test(baseUrl) && /^\/api(\/|$)/i.test(url)) {
    const stripped = url.replace(/^\/api/i, '');
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return url;
};

/**
 * Classify HTTP errors clearly, distinguishing 404 API base URL mismatches
 * from missing backend routes or incorrect HTTP methods.
 */
export const classifyApiError = (error) => {
  if (error?.response) {
    const status = error.response.status;
    const backendMsg = error.response.data?.message || '';
    const contentType = String(error.response.headers?.['content-type'] || '');

    if (status === 404) {
      if (
        (/^Not Found - \/(?!api\/)/i.test(backendMsg)) ||
        contentType.includes('text/html')
      ) {
        return {
          errorType: 'INVALID_API_BASE_URL',
          message:
            'API endpoint not found. Check that VITE_API_BASE_URL points to your backend /api base URL.'
        };
      }
      if (/^Not Found - \/api\//i.test(backendMsg)) {
        return {
          errorType: 'ROUTE_NOT_FOUND',
          message: `Backend route not found or unsupported HTTP method (${backendMsg.replace(/^Not Found - /i, '')}).`
        };
      }
      return {
        errorType: 'ROUTE_NOT_FOUND',
        message: backendMsg || 'Requested resource was not found.'
      };
    }

    if (status === 405) {
      return {
        errorType: 'METHOD_NOT_ALLOWED',
        message: 'Incorrect HTTP method for this API endpoint.'
      };
    }

    return {
      errorType: 'API_ERROR',
      message: backendMsg || 'An unexpected error occurred. Please try again.'
    };
  }

  if (error?.request) {
    return {
      errorType: 'NETWORK_ERROR',
      message: 'Unable to connect to the server. Please check your connection.'
    };
  }

  return {
    errorType: 'CLIENT_ERROR',
    message: error?.message || 'An unexpected error occurred. Please try again.'
  };
};
