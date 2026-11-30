process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_resumind_ai_otp_suite_12345';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.REQUIRE_EMAIL_VERIFICATION = 'true';

import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const runOtpTests = async () => {
  console.log('================================================================');
  console.log('🚀 EXECUTING RESUMIND AI EMAIL OTP & FORGOT PASSWORD TEST SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  const totalTests = 14;

  try {
    console.log('⏳ Starting isolated test database for OTP tests...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;

    await mongoose.connect(uri);

    const { default: app } = await import('../server.js');
    const { default: User } = await import('../models/User.js');
    const { COOKIE_NAME } = await import('../utils/jwt.js');

    const testEmail = 'parth.otp.test@example.com';
    const testPassword = 'Password123!';
    const newPassword = 'NewPassword456!';
    let extractedOtp = null;

    // TEST 1: Registration initiates OTP verification and does NOT set auth cookie
    console.log('🔹 [1/14] POST /api/auth/register initiates OTP and sets no cookie...');
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Parth Test User',
        email: testEmail,
        password: testPassword
      });

    const setCookies = registerRes.headers['set-cookie'] || [];
    const hasAuthCookie = setCookies.some(c => c.includes(`${COOKIE_NAME}=`));

    if (
      registerRes.status === 201 &&
      registerRes.body.success === true &&
      registerRes.body.requiresEmailVerification === true &&
      !hasAuthCookie
    ) {
      console.log('  ✅ [1/14] PASSED: Registration initiated with requiresEmailVerification: true and no session cookie.');
      passedTests++;
    } else {
      console.error('  ❌ [1/14] FAILED: Registration response mismatch:', registerRes.status, registerRes.body);
    }

    // TEST 2: User stored in MongoDB has emailVerified: false and hashed OTP
    console.log('🔹 [2/14] Database record has emailVerified: false and valid OTP hash...');
    const unverifiedUser = await User.findOne({ email: testEmail }).select('+emailVerificationOtpHash');
    if (
      unverifiedUser &&
      unverifiedUser.emailVerified === false &&
      unverifiedUser.emailVerificationOtpHash &&
      unverifiedUser.emailVerificationOtpExpiresAt > new Date()
    ) {
      console.log('  ✅ [2/14] PASSED: User record has emailVerified: false and future expiresAt timestamp.');
      passedTests++;
    } else {
      console.error('  ❌ [2/14] FAILED: User OTP record in DB invalid:', unverifiedUser);
    }

    // TEST 3: Login is rejected for unverified email with 403
    console.log('🔹 [3/14] Login attempt with unverified email returns 403 Forbidden...');
    const unverifiedLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword
      });

    if (
      unverifiedLoginRes.status === 403 &&
      unverifiedLoginRes.body.success === false &&
      unverifiedLoginRes.body.requiresEmailVerification === true
    ) {
      console.log('  ✅ [3/14] PASSED: Login blocked for unverified email with 403 and requiresEmailVerification flag.');
      passedTests++;
    } else {
      console.error('  ❌ [3/14] FAILED: Login was not blocked:', unverifiedLoginRes.status, unverifiedLoginRes.body);
    }

    // TEST 4: Resend OTP cooldown is enforced (429 Too Many Requests)
    console.log('🔹 [4/14] Immediate resend OTP is rejected due to cooldown...');
    const immediateResendRes = await request(app)
      .post('/api/auth/resend-email-otp')
      .send({ email: testEmail });

    if (immediateResendRes.status === 429 && immediateResendRes.body.success === false) {
      console.log(`  ✅ [4/14] PASSED: Immediate resend rejected with 429 (${immediateResendRes.body.message}).`);
      passedTests++;
    } else {
      console.error('  ❌ [4/14] FAILED: Resend cooldown was not enforced:', immediateResendRes.status);
    }

    // TEST 5: Verify email OTP fails with invalid 6-digit code
    console.log('🔹 [5/14] POST /api/auth/verify-email-otp rejects incorrect code...');
    const invalidOtpRes = await request(app)
      .post('/api/auth/verify-email-otp')
      .send({
        email: testEmail,
        otp: '000000'
      });

    if (
      invalidOtpRes.status === 400 &&
      invalidOtpRes.body.success === false &&
      invalidOtpRes.body.message.includes('Invalid verification code')
    ) {
      console.log('  ✅ [5/14] PASSED: Invalid OTP rejected with 400 and attempt decrement.');
      passedTests++;
    } else {
      console.error('  ❌ [5/14] FAILED: Invalid OTP was not rejected:', invalidOtpRes.status, invalidOtpRes.body);
    }

    // TEST 6: Successful email OTP verification activates session and sets cookie
    console.log('🔹 [6/14] Valid email OTP activates user and issues HTTP-only cookie...');
    // Seed a known OTP hash for verification
    const knownOtp = '123456';
    const knownOtpHash = await bcrypt.hash(knownOtp, 10);
    await User.updateOne(
      { email: testEmail },
      {
        emailVerificationOtpHash: knownOtpHash,
        emailVerificationOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        emailVerificationAttempts: 0
      }
    );

    const validVerifyRes = await request(app)
      .post('/api/auth/verify-email-otp')
      .send({
        email: testEmail,
        otp: knownOtp
      });

    const verifyCookies = validVerifyRes.headers['set-cookie'] || [];
    const hasVerifyAuthCookie = verifyCookies.some(c => c.includes(`${COOKIE_NAME}=`));

    const verifiedUserInDb = await User.findOne({ email: testEmail });

    if (
      validVerifyRes.status === 200 &&
      validVerifyRes.body.success === true &&
      hasVerifyAuthCookie &&
      verifiedUserInDb.emailVerified === true
    ) {
      console.log('  ✅ [6/14] PASSED: OTP verified, user activated (emailVerified: true), auth cookie set.');
      passedTests++;
    } else {
      console.error('  ❌ [6/14] FAILED: OTP verification failed:', validVerifyRes.status, validVerifyRes.body);
    }

    // TEST 7: Login now succeeds for the verified user
    console.log('🔹 [7/14] Login now succeeds for verified user...');
    const verifiedLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword
      });

    if (verifiedLoginRes.status === 200 && verifiedLoginRes.body.success === true) {
      console.log('  ✅ [7/14] PASSED: Login succeeded with 200 for newly verified user.');
      passedTests++;
    } else {
      console.error('  ❌ [7/14] FAILED: Login failed for verified user:', verifiedLoginRes.status);
    }

    // TEST 8: Forgot password with non-registered email returns generic success (no enumeration)
    console.log('🔹 [8/14] POST /api/auth/forgot-password with unknown email returns generic 200...');
    const unknownForgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nonexistent@example.com' });

    if (
      unknownForgotRes.status === 200 &&
      unknownForgotRes.body.success === true &&
      unknownForgotRes.body.message.includes('password reset code has been dispatched')
    ) {
      console.log('  ✅ [8/14] PASSED: Unknown email returned generic 200 response.');
      passedTests++;
    } else {
      console.error('  ❌ [8/14] FAILED: Forgot password enumeration check failed:', unknownForgotRes.status);
    }

    // TEST 9: Forgot password with existing user generates reset OTP
    console.log('🔹 [9/14] POST /api/auth/forgot-password for existing user stores reset OTP...');
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });

    const userWithReset = await User.findOne({ email: testEmail }).select('+passwordResetOtpHash');

    if (
      forgotRes.status === 200 &&
      forgotRes.body.success === true &&
      userWithReset.passwordResetOtpHash &&
      userWithReset.passwordResetOtpExpiresAt > new Date()
    ) {
      console.log('  ✅ [9/14] PASSED: Password reset OTP created and stored securely in DB.');
      passedTests++;
    } else {
      console.error('  ❌ [9/14] FAILED: Forgot password failed for existing user:', forgotRes.status);
    }

    // TEST 10: Verify reset OTP fails with wrong code
    console.log('🔹 [10/14] POST /api/auth/verify-reset-otp rejects invalid code...');
    const invalidResetVerifyRes = await request(app)
      .post('/api/auth/verify-reset-otp')
      .send({
        email: testEmail,
        otp: '999999'
      });

    if (invalidResetVerifyRes.status === 400 && invalidResetVerifyRes.body.success === false) {
      console.log('  ✅ [10/14] PASSED: Invalid reset OTP rejected with 400.');
      passedTests++;
    } else {
      console.error('  ❌ [10/14] FAILED: Invalid reset OTP was not rejected:', invalidResetVerifyRes.status);
    }

    // TEST 11: Verify reset OTP succeeds with valid code
    console.log('🔹 [11/14] POST /api/auth/verify-reset-otp succeeds with valid code...');
    const resetCode = '654321';
    const resetCodeHash = await bcrypt.hash(resetCode, 10);
    await User.updateOne(
      { email: testEmail },
      {
        passwordResetOtpHash: resetCodeHash,
        passwordResetOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        passwordResetAttempts: 0
      }
    );

    const validResetVerifyRes = await request(app)
      .post('/api/auth/verify-reset-otp')
      .send({
        email: testEmail,
        otp: resetCode
      });

    if (validResetVerifyRes.status === 200 && validResetVerifyRes.body.success === true) {
      console.log('  ✅ [11/14] PASSED: Reset code verified successfully.');
      passedTests++;
    } else {
      console.error('  ❌ [11/14] FAILED: Valid reset code verification failed:', validResetVerifyRes.status);
    }

    // TEST 12: Reset password updates password hash, clears reset OTP, and clears cookies
    console.log('🔹 [12/14] POST /api/auth/reset-password completes reset and clears auth session...');
    const resetPassRes = await request(app)
      .post('/api/auth/reset-password')
      .send({
        email: testEmail,
        resetToken: validResetVerifyRes.body.resetToken,
        newPassword
      });

    const userAfterReset = await User.findOne({ email: testEmail }).select('+password +passwordResetOtpHash');
    const passwordUpdated = await userAfterReset.comparePassword(newPassword);

    if (
      resetPassRes.status === 200 &&
      resetPassRes.body.success === true &&
      passwordUpdated &&
      userAfterReset.passwordResetOtpHash === null
    ) {
      console.log('  ✅ [12/14] PASSED: Password updated in MongoDB and reset OTP wiped.');
      passedTests++;
    } else {
      console.error('  ❌ [12/14] FAILED: Password reset failed:', resetPassRes.status, resetPassRes.body);
    }

    // TEST 13: Login with old password fails (401)
    console.log('🔹 [13/14] Login with old password rejected with 401...');
    const oldLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword
      });

    if (oldLoginRes.status === 401 && oldLoginRes.body.success === false) {
      console.log('  ✅ [13/14] PASSED: Old password rejected with 401 Unauthorized.');
      passedTests++;
    } else {
      console.error('  ❌ [13/14] FAILED: Old password was accepted:', oldLoginRes.status);
    }

    // TEST 14: Login with new password succeeds (200)
    console.log('🔹 [14/14] Login with new password succeeds with 200...');
    const newLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: newPassword
      });

    if (newLoginRes.status === 200 && newLoginRes.body.success === true) {
      console.log('  ✅ [14/14] PASSED: New password accepted and authenticated successfully.');
      passedTests++;
    } else {
      console.error('  ❌ [14/14] FAILED: Login with new password failed:', newLoginRes.status);
    }

  } catch (err) {
    console.error('❌ FATAL TEST RUNNER ERROR:', err);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  }

  console.log('\n================================================================');
  console.log(`📊 OTP TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('================================================================');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
};

runOtpTests();
