import assert from 'assert';
import {
  normalizeApiBaseUrl,
  normalizeRequestPath,
  classifyApiError
} from '../src/utils/apiUrl.js';

console.log('================================================================');
console.log('🔗 EXECUTING FRONTEND API URL & ERROR CLASSIFICATION TESTS');
console.log('================================================================');

// 1. Base URL missing /api automatically gets /api appended
assert.strictEqual(
  normalizeApiBaseUrl('https://resumind-backend.onrender.com', true),
  'https://resumind-backend.onrender.com/api'
);

// 2. Base URL with trailing slash and no /api
assert.strictEqual(
  normalizeApiBaseUrl('https://resumind-backend.onrender.com///', true),
  'https://resumind-backend.onrender.com/api'
);

// 3. Base URL already ending with /api or /api/ does not duplicate /api
assert.strictEqual(
  normalizeApiBaseUrl('https://resumind-backend.onrender.com/api', true),
  'https://resumind-backend.onrender.com/api'
);
assert.strictEqual(
  normalizeApiBaseUrl('https://resumind-backend.onrender.com/api/', true),
  'https://resumind-backend.onrender.com/api'
);

// 4. Empty URL in production never falls back to localhost
assert.strictEqual(normalizeApiBaseUrl('', true), '/api');

// 5. Empty URL in development falls back to localhost:5000/api
assert.strictEqual(normalizeApiBaseUrl('', false), 'http://localhost:5000/api');

// 6. Request path normalization prevents /api/api/... duplication
assert.strictEqual(
  normalizeRequestPath('/api/auth/register', 'https://resumind-backend.onrender.com/api'),
  '/auth/register'
);
assert.strictEqual(
  normalizeRequestPath('/auth/login', 'https://resumind-backend.onrender.com/api'),
  '/auth/login'
);
assert.strictEqual(
  normalizeRequestPath('/admin/auth/login', 'https://resumind-backend.onrender.com/api'),
  '/admin/auth/login'
);

// 7. 404 classification distinguishes missing /api base URL vs missing backend route vs 405
const baseMismatch = classifyApiError({
  response: {
    status: 404,
    data: { message: 'Not Found - /auth/register' },
    headers: { 'content-type': 'application/json' }
  }
});
assert.strictEqual(baseMismatch.errorType, 'INVALID_API_BASE_URL');

const missingRoute = classifyApiError({
  response: {
    status: 404,
    data: { message: 'Not Found - /api/auth/nonexistent' },
    headers: { 'content-type': 'application/json' }
  }
});
assert.strictEqual(missingRoute.errorType, 'ROUTE_NOT_FOUND');

const methodErr = classifyApiError({
  response: {
    status: 405,
    data: {},
    headers: {}
  }
});
assert.strictEqual(methodErr.errorType, 'METHOD_NOT_ALLOWED');

console.log('✅ All 7 API URL & Error Classification assertions PASSED!');
