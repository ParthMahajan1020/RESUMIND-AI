import fs from 'fs';
import {
  validateFullName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../src/utils/validators.js';

console.log('================================================================');
console.log('🧪 TESTING CLIENT-SIDE VALIDATION & LOGIC');
console.log('================================================================\n');

let passed = 0;
let total = 8;

// Test 1: Full Name Validator
if (
  validateFullName('') === 'Full name is required' &&
  validateFullName('A') === 'Full name must be at least 2 characters long' &&
  validateFullName('Parth Mahajan') === null
) {
  console.log('  ✅ [1/8] PASSED: validateFullName handles empty, short, and valid names.');
  passed++;
} else {
  console.error('  ❌ [1/8] FAILED: validateFullName failed.');
}

// Test 2: Email Validator
if (
  validateEmail('') === 'Email is required' &&
  validateEmail('invalid-email') === 'Enter a valid email address' &&
  validateEmail('user@domain.com') === null
) {
  console.log('  ✅ [2/8] PASSED: validateEmail handles empty, invalid, and valid emails.');
  passed++;
} else {
  console.error('  ❌ [2/8] FAILED: validateEmail failed.');
}

// Test 3: Password Validator
if (
  validatePassword('') === 'Password is required' &&
  validatePassword('short') === 'Password must be at least 8 characters long' &&
  validatePassword('ValidPass123') === null
) {
  console.log('  ✅ [3/8] PASSED: validatePassword enforces 8+ characters requirement.');
  passed++;
} else {
  console.error('  ❌ [3/8] FAILED: validatePassword failed.');
}

// Test 4: Confirm Password Validator
if (
  validateConfirmPassword('Pass1234', '') === 'Please confirm your password' &&
  validateConfirmPassword('Pass1234', 'MismatchPass') === 'Passwords do not match' &&
  validateConfirmPassword('Pass1234', 'Pass1234') === null
) {
  console.log('  ✅ [4/8] PASSED: validateConfirmPassword enforces matching passwords.');
  passed++;
} else {
  console.error('  ❌ [4/8] FAILED: validateConfirmPassword failed.');
}

// Test 5: Verify environment variable file
const envFile = fs.readFileSync('.env', 'utf-8');
if (envFile.includes('VITE_API_URL=http://localhost:5000/api')) {
  console.log('  ✅ [5/8] PASSED: client/.env contains correct VITE_API_URL configuration.');
  passed++;
} else {
  console.error('  ❌ [5/8] FAILED: client/.env VITE_API_URL is missing or incorrect.');
}

// Test 6: Verify api.js exports default instance
import api from '../src/services/api.js';
if (api && typeof api.get === 'function' && typeof api.post === 'function') {
  console.log('  ✅ [6/8] PASSED: Centralized Axios instance is configured.');
  passed++;
} else {
  console.error('  ❌ [6/8] FAILED: api.js does not export a valid Axios instance.');
}

// Test 7: Verify authService functions exist
import authService from '../src/services/authService.js';
if (
  typeof authService.register === 'function' &&
  typeof authService.login === 'function' &&
  typeof authService.logout === 'function' &&
  typeof authService.getCurrentUser === 'function'
) {
  console.log('  ✅ [7/8] PASSED: authService exports register, login, logout, and getCurrentUser.');
  passed++;
} else {
  console.error('  ❌ [7/8] FAILED: authService missing expected functions.');
}

// Test 8: Verify no localStorage or sessionStorage token storage
const authContextSource = fs.readFileSync('src/context/AuthContext.jsx', 'utf-8');
const apiSource = fs.readFileSync('src/services/api.js', 'utf-8');
const authServiceSource = fs.readFileSync('src/services/authService.js', 'utf-8');

const combined = authContextSource + apiSource + authServiceSource;
const hasLocalStorage = combined.includes('localStorage');
const hasSessionStorage = combined.includes('sessionStorage');

if (!hasLocalStorage && !hasSessionStorage) {
  console.log('  ✅ [8/8] PASSED: Verified zero localStorage or sessionStorage usage (strict HTTP-only cookie auth).');
  passed++;
} else {
  console.error('  ❌ [8/8] FAILED: Detected localStorage or sessionStorage in frontend auth files.');
}

console.log('\n================================================================');
console.log(`📊 CLIENT TEST RESULTS: ${passed}/${total} TESTS PASSED`);
console.log('================================================================');

process.exit(passed === total ? 0 : 1);
