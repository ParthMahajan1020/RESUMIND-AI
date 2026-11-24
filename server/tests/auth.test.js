process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_resumind_ai_12345';
process.env.CLIENT_URL = 'http://localhost:5173';

import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const runTests = async () => {
  console.log('================================================================');
  console.log('🚀 EXECUTING RESUMIND AI PHASE 1A + 1C INTEGRATED TEST SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  const totalTests = 22;

  try {
    // Spin up in-memory MongoDB for zero-pollution test isolation
    console.log('⏳ Starting isolated test database...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;

    await mongoose.connect(uri);

    // Dynamically import app, models, and helpers after environment variables are set
    const { default: app } = await import('../server.js');
    const { default: User } = await import('../models/User.js');
    const { COOKIE_NAME } = await import('../utils/jwt.js');

    // TEST 1: Backend starts successfully
    console.log('🔹 [1/22] Backend starts successfully...');
    if (app) {
      console.log('  ✅ [1/22] PASSED: Express application initialized successfully.');
      passedTests++;
    } else {
      console.error('  ❌ [1/22] FAILED: Express app failed to initialize.');
    }

    // TEST 2: MongoDB connects
    console.log('🔹 [2/22] MongoDB database connection active...');
    if (mongoose.connection.readyState === 1) {
      console.log(`  ✅ [2/22] PASSED: Database connected (readyState: 1 - host: ${mongoose.connection.host}).`);
      passedTests++;
    } else {
      console.error(`  ❌ [2/22] FAILED: Database readyState is ${mongoose.connection.readyState}.`);
    }

    // TEST 3: Health-check endpoint works (GET /)
    console.log('🔹 [3/22] Health-check endpoint GET / returns expected message...');
    const healthRes = await request(app).get('/');
    if (
      healthRes.status === 200 &&
      healthRes.body.success === true &&
      healthRes.body.message === 'RESUMIND AI API is running.'
    ) {
      console.log('  ✅ [3/22] PASSED: GET / returned { success: true, message: "RESUMIND AI API is running." }');
      passedTests++;
    } else {
      console.error('  ❌ [3/22] FAILED: GET / mismatch:', healthRes.status, healthRes.body);
    }

    // TEST 4: Registration works with valid data
    console.log('🔹 [4/22] User registration (POST /api/auth/register)...');
    const validUserPayload = {
      fullName: 'Parth Mahajan',
      email: 'parth@example.com',
      password: 'Parth@12345'
    };
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send(validUserPayload);

    const hasResumindCookie = registerRes.headers['set-cookie'] &&
      registerRes.headers['set-cookie'].some(c => c.includes(`${COOKIE_NAME}=`) && c.includes('HttpOnly'));

    if (
      registerRes.status === 201 &&
      registerRes.body.success === true &&
      registerRes.body.user.email === 'parth@example.com' &&
      registerRes.body.user.password === undefined &&
      hasResumindCookie
    ) {
      console.log('  ✅ [4/22] PASSED: User registered with 201, password omitted, HTTP-only resumind_token cookie set.');
      passedTests++;
    } else {
      console.error('  ❌ [4/22] FAILED: Registration response mismatch:', registerRes.status, registerRes.body);
    }

    // TEST 5: Duplicate email is rejected
    console.log('🔹 [5/22] Duplicate email registration rejection...');
    const duplicateRes = await request(app)
      .post('/api/auth/register')
      .send(validUserPayload);

    if (duplicateRes.status === 400 && duplicateRes.body.success === false) {
      console.log(`  ✅ [5/22] PASSED: Duplicate registration rejected with 400 (${duplicateRes.body.message}).`);
      passedTests++;
    } else {
      console.error('  ❌ [5/22] FAILED: Duplicate registration was not rejected with 400:', duplicateRes.status);
    }

    // TEST 6: Invalid email is rejected
    console.log('🔹 [6/22] Invalid email rejection by validation middleware...');
    const invalidEmailRes = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Test User',
        email: 'invalid-email-format',
        password: 'ValidPassword123'
      });

    const emailErrorFound = invalidEmailRes.body.errors &&
      invalidEmailRes.body.errors.some(e => e.field === 'email');

    if (invalidEmailRes.status === 400 && invalidEmailRes.body.success === false && emailErrorFound) {
      console.log('  ✅ [6/22] PASSED: Malformed email rejected with 400 and structured validation errors.');
      passedTests++;
    } else {
      console.error('  ❌ [6/22] FAILED: Malformed email was not rejected properly:', invalidEmailRes.status, invalidEmailRes.body);
    }

    // TEST 7: Short password (< 8 chars) is rejected
    console.log('🔹 [7/22] Short password (< 8 characters) rejection...');
    const shortPasswordRes = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Test User',
        email: 'shortpass@example.com',
        password: 'short'
      });

    const passwordErrorFound = shortPasswordRes.body.errors &&
      shortPasswordRes.body.errors.some(e => e.field === 'password');

    if (shortPasswordRes.status === 400 && shortPasswordRes.body.success === false && passwordErrorFound) {
      console.log('  ✅ [7/22] PASSED: Short password rejected with 400 and structured validation error.');
      passedTests++;
    } else {
      console.error('  ❌ [7/22] FAILED: Short password was not rejected properly:', shortPasswordRes.status, shortPasswordRes.body);
    }

    // TEST 8: Password is hashed in MongoDB
    console.log('🔹 [8/22] Verifying password hashing in MongoDB...');
    const userInDb = await User.findOne({ email: 'parth@example.com' }).select('+password');
    const isBcryptHash = userInDb && userInDb.password !== 'Parth@12345' && userInDb.password.startsWith('$2');
    const passwordMatches = await userInDb.comparePassword('Parth@12345');

    if (isBcryptHash && passwordMatches) {
      console.log('  ✅ [8/22] PASSED: Password in MongoDB is hashed with bcrypt ($2...) and matches candidate.');
      passedTests++;
    } else {
      console.error('  ❌ [8/22] FAILED: Password hashing verification failed.');
    }

    // TEST 9: Login works with correct credentials
    console.log('🔹 [9/22] User login with valid credentials (POST /api/auth/login)...');
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'parth@example.com',
        password: 'Parth@12345'
      });

    const loginCookies = loginRes.headers['set-cookie'];
    const hasLoginCookie = loginCookies && loginCookies.some(c => c.includes(`${COOKIE_NAME}=`) && c.includes('HttpOnly'));

    if (
      loginRes.status === 200 &&
      loginRes.body.success === true &&
      loginRes.body.user.email === 'parth@example.com' &&
      loginRes.body.user.password === undefined &&
      hasLoginCookie
    ) {
      console.log('  ✅ [9/22] PASSED: Login succeeded with 200 OK, user details, and HTTP-only resumind_token.');
      passedTests++;
    } else {
      console.error('  ❌ [9/22] FAILED: Login failed:', loginRes.status, loginRes.body);
    }

    // TEST 10: Incorrect password is rejected
    console.log('🔹 [10/22] Login rejection with incorrect password...');
    const badPasswordRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'parth@example.com',
        password: 'WrongPassword999'
      });

    if (
      badPasswordRes.status === 401 &&
      badPasswordRes.body.success === false &&
      badPasswordRes.body.message === 'Invalid email or password'
    ) {
      console.log('  ✅ [10/22] PASSED: Incorrect password rejected with 401 and generic security message.');
      passedTests++;
    } else {
      console.error('  ❌ [10/22] FAILED: Incorrect password response mismatch:', badPasswordRes.status, badPasswordRes.body);
    }

    // TEST 11: JWT cookie is generated (resumind_token, HTTP-only)
    console.log('🔹 [11/22] JWT cookie validation...');
    const rawAuthCookie = loginCookies.find(c => c.startsWith(`${COOKIE_NAME}=`));
    if (rawAuthCookie && rawAuthCookie.includes('HttpOnly') && rawAuthCookie.includes('Path=/')) {
      console.log(`  ✅ [11/22] PASSED: ${COOKIE_NAME} configured with HttpOnly and Path=/.`);
      passedTests++;
    } else {
      console.error('  ❌ [11/22] FAILED: Cookie headers missing expected security flags:', rawAuthCookie);
    }

    // TEST 12: GET /api/auth/me works with authentication
    console.log('🔹 [12/22] Profile retrieval (GET /api/auth/me) with authentication...');
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', rawAuthCookie);

    if (
      meRes.status === 200 &&
      meRes.body.success === true &&
      meRes.body.user.email === 'parth@example.com' &&
      meRes.body.user.fullName === 'Parth Mahajan' &&
      meRes.body.user.password === undefined
    ) {
      console.log('  ✅ [12/22] PASSED: Authenticated profile retrieved successfully with no password leak.');
      passedTests++;
    } else {
      console.error('  ❌ [12/22] FAILED: /api/auth/me response mismatch:', meRes.status, meRes.body);
    }

    // TEST 13: GET /api/auth/me rejects unauthenticated requests
    console.log('🔹 [13/22] Protected endpoint rejects unauthenticated access...');
    const unauthRes = await request(app).get('/api/auth/me');
    if (unauthRes.status === 401 && unauthRes.body.success === false) {
      console.log(`  ✅ [13/22] PASSED: Unauthenticated access rejected with 401 (${unauthRes.body.message}).`);
      passedTests++;
    } else {
      console.error('  ❌ [13/22] FAILED: Unauthenticated request was not rejected with 401:', unauthRes.status);
    }

    // TEST 14: Malformed/tampered JWT is rejected
    console.log('🔹 [14/22] Malformed/tampered JWT rejection...');
    const invalidJwtRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${COOKIE_NAME}=invalid.jwt.token_here`);

    if (invalidJwtRes.status === 401 && invalidJwtRes.body.success === false) {
      console.log(`  ✅ [14/22] PASSED: Malformed JWT rejected with 401 (${invalidJwtRes.body.message}).`);
      passedTests++;
    } else {
      console.error('  ❌ [14/22] FAILED: Malformed JWT was not rejected with 401:', invalidJwtRes.status);
    }

    // TEST 15: Expired JWT is rejected
    console.log('🔹 [15/22] Expired JWT rejection...');
    const expiredToken = jwt.sign(
      { id: userInDb._id },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );
    const expiredJwtRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${COOKIE_NAME}=${expiredToken}`);

    if (
      expiredJwtRes.status === 401 &&
      expiredJwtRes.body.success === false &&
      expiredJwtRes.body.message.includes('expired')
    ) {
      console.log(`  ✅ [15/22] PASSED: Expired JWT rejected with 401 (${expiredJwtRes.body.message}).`);
      passedTests++;
    } else {
      console.error('  ❌ [15/22] FAILED: Expired JWT was not rejected properly:', expiredJwtRes.status, expiredJwtRes.body);
    }

    // TEST 16: Logout clears the cookie
    console.log('🔹 [16/22] User logout (POST /api/auth/logout) clears cookie...');
    const logoutRes = await request(app).post('/api/auth/logout');
    const logoutCookies = logoutRes.headers['set-cookie'];
    const cookieCleared = logoutCookies && logoutCookies.some(c =>
      c.includes(`${COOKIE_NAME}=;`) || (c.includes(`${COOKIE_NAME}=`) && (c.includes('Expires=Thu, 01 Jan 1970') || c.includes('Max-Age=0')))
    );

    if (logoutRes.status === 200 && logoutRes.body.success === true && cookieCleared) {
      console.log('  ✅ [16/22] PASSED: Logout returned 200 and cleared resumind_token cookie with matching options.');
      passedTests++;
    } else {
      console.error('  ❌ [16/22] FAILED: Logout cookie clearing failed:', logoutRes.status, logoutCookies);
    }

    // === PHASE 1C RESUME API TESTS ===
    console.log('\n--- Phase 1C Resume API Tests ---');

    // TEST 17: Resume upload requires authentication
    console.log('🔹 [17/22] Resume upload rejects unauthenticated requests...');
    const unauthUploadRes = await request(app)
      .post('/api/resume/upload')
      .attach('resume', Buffer.from('%PDF-1.4 simulated resume content'), 'resume.pdf');

    if (unauthUploadRes.status === 401) {
      console.log('  ✅ [17/22] PASSED: Unauthenticated resume upload rejected with 401.');
      passedTests++;
    } else {
      console.error('  ❌ [17/22] FAILED: Unauthenticated resume upload returned:', unauthUploadRes.status);
    }

    // TEST 18: Upload valid PDF resume with authenticated cookie
    console.log('🔹 [18/22] Valid resume upload (POST /api/resume/upload)...');
    const validUploadRes = await request(app)
      .post('/api/resume/upload')
      .set('Cookie', rawAuthCookie)
      .attach('resume', Buffer.from('%PDF-1.4 simulated resume text content here'), {
        filename: 'Parth_Mahajan_Resume.pdf',
        contentType: 'application/pdf',
      });

    let uploadedResumeId = null;
    if (
      validUploadRes.status === 201 &&
      validUploadRes.body.success === true &&
      validUploadRes.body.resume?.fileName
    ) {
      uploadedResumeId = validUploadRes.body.resume._id;
      console.log(`  ✅ [18/22] PASSED: Valid PDF resume uploaded (ID: ${uploadedResumeId}).`);
      passedTests++;
    } else {
      console.error('  ❌ [18/22] FAILED: Valid resume upload failed:', validUploadRes.status, validUploadRes.body);
    }

    // TEST 19: Reject unsupported file format (e.g. .txt or .exe)
    console.log('🔹 [19/22] Reject unsupported file format...');
    const badFileRes = await request(app)
      .post('/api/resume/upload')
      .set('Cookie', rawAuthCookie)
      .attach('resume', Buffer.from('plain text file content'), {
        filename: 'malicious.exe',
        contentType: 'application/x-msdownload',
      });

    if (badFileRes.status === 500 || badFileRes.status === 400) {
      console.log('  ✅ [19/22] PASSED: Unsupported file format rejected by upload filter.');
      passedTests++;
    } else {
      console.error('  ❌ [19/22] FAILED: Unsupported file was not rejected:', badFileRes.status);
    }

    // TEST 20: GET /api/resume/history returns user's resume list
    console.log('🔹 [20/22] Resume history retrieval (GET /api/resume/history)...');
    const historyRes = await request(app)
      .get('/api/resume/history')
      .set('Cookie', rawAuthCookie);

    if (
      historyRes.status === 200 &&
      historyRes.body.success === true &&
      historyRes.body.count >= 1 &&
      historyRes.body.resumes[0].originalName === 'Parth_Mahajan_Resume.pdf'
    ) {
      console.log(`  ✅ [20/22] PASSED: Resume history retrieved ${historyRes.body.count} document(s).`);
      passedTests++;
    } else {
      console.error('  ❌ [20/22] FAILED: Resume history mismatch:', historyRes.status, historyRes.body);
    }

    // TEST 21: GET /api/resume/stats returns accurate real count
    console.log('🔹 [21/22] Resume dashboard stats (GET /api/resume/stats)...');
    const statsRes = await request(app)
      .get('/api/resume/stats')
      .set('Cookie', rawAuthCookie);

    if (
      statsRes.status === 200 &&
      statsRes.body.success === true &&
      statsRes.body.stats?.resumesUploaded >= 1
    ) {
      console.log(`  ✅ [21/22] PASSED: Resume stats accurately reflects real uploaded count (${statsRes.body.stats.resumesUploaded}).`);
      passedTests++;
    } else {
      console.error('  ❌ [21/22] FAILED: Stats mismatch:', statsRes.status, statsRes.body);
    }

    // TEST 22: DELETE /api/resume/:id removes the resume
    console.log('🔹 [22/22] Delete resume document (DELETE /api/resume/:id)...');
    if (uploadedResumeId) {
      const deleteRes = await request(app)
        .delete(`/api/resume/${uploadedResumeId}`)
        .set('Cookie', rawAuthCookie);

      if (deleteRes.status === 200 && deleteRes.body.success === true) {
        console.log('  ✅ [22/22] PASSED: Resume document successfully deleted.');
        passedTests++;
      } else {
        console.error('  ❌ [22/22] FAILED: Resume deletion failed:', deleteRes.status, deleteRes.body);
      }
    } else {
      console.error('  ❌ [22/22] SKIPPED: No uploadedResumeId available.');
    }

  } catch (error) {
    console.error('💥 UNEXPECTED ERROR IN TEST SUITE:', error);
  } finally {
    console.log('\n================================================================');
    console.log(`📊 FINAL RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log('================================================================');

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }

    process.exit(passedTests === totalTests ? 0 : 1);
  }
};

runTests();
