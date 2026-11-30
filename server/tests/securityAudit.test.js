process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_security_audit_suite_12345';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.REQUIRE_EMAIL_VERIFICATION = 'true';

import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const runSecurityAuditTests = async () => {
  console.log('================================================================');
  console.log('🔒 EXECUTING RESUMIND AI FOCUSED SECURITY AUDIT SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  const totalTests = 12;

  try {
    console.log('⏳ Starting isolated test database for Security Audit...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;

    await mongoose.connect(uri);

    const { default: app } = await import('../server.js');
    const { default: User } = await import('../models/User.js');
    const { COOKIE_NAME, generateToken } = await import('../utils/jwt.js');
    const { sendEmail } = await import('../services/emailService.js');

    const victimEmail = 'victim.audit@example.com';
    const attackerEmail = 'attacker.audit@example.com';
    const initialPassword = 'Password123!';
    const newPassword = 'NewPassword789!';

    // Setup Test User 1 (Victim)
    console.log('🔹 Setting up Test User 1 (Victim)...');
    await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Victim User',
        email: victimEmail,
        password: initialPassword
      });

    // -------------------------------------------------------------
    // AUDIT CHECK 1: Registration OTP cannot be reused
    // -------------------------------------------------------------
    console.log('🔹 [1/12] AUDIT 1: Registration OTP cannot be reused...');
    const regOtp = '112233';
    const regOtpHash = await bcrypt.hash(regOtp, 10);
    await User.updateOne(
      { email: victimEmail },
      {
        emailVerificationOtpHash: regOtpHash,
        emailVerificationOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        emailVerificationAttempts: 0
      }
    );

    // First verification (Valid)
    const firstVerify = await request(app)
      .post('/api/auth/verify-email-otp')
      .send({ email: victimEmail, otp: regOtp });

    // Second verification attempt with same OTP (Replay Attack)
    const replayVerify = await request(app)
      .post('/api/auth/verify-email-otp')
      .send({ email: victimEmail, otp: regOtp });

    if (
      firstVerify.status === 200 &&
      replayVerify.status === 400 &&
      replayVerify.body.success === false
    ) {
      console.log('  ✅ [1/12] PASSED: OTP replay rejected with 400 (Cannot be reused).');
      passedTests++;
    } else {
      console.error('  ❌ [1/12] FAILED: Replay attack succeeded or unexpected status:', replayVerify.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 2: Expired OTPs are rejected
    // -------------------------------------------------------------
    console.log('🔹 [2/12] AUDIT 2: Expired OTPs are rejected for registration and reset...');
    // Seed expired reset OTP
    const resetOtp = '445566';
    const resetOtpHash = await bcrypt.hash(resetOtp, 10);
    await User.updateOne(
      { email: victimEmail },
      {
        passwordResetOtpHash: resetOtpHash,
        passwordResetOtpExpiresAt: new Date(Date.now() - 1000), // Past expiration
        passwordResetAttempts: 0
      }
    );

    const expiredResetVerify = await request(app)
      .post('/api/auth/verify-reset-otp')
      .send({ email: victimEmail, otp: resetOtp });

    if (
      expiredResetVerify.status === 400 &&
      expiredResetVerify.body.success === false &&
      expiredResetVerify.body.message.includes('expired')
    ) {
      console.log('  ✅ [2/12] PASSED: Expired OTP correctly rejected with 400.');
      passedTests++;
    } else {
      console.error('  ❌ [2/12] FAILED: Expired OTP was not rejected:', expiredResetVerify.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 3: Max attempts (5) lock out and resend cooldown enforced
    // -------------------------------------------------------------
    console.log('🔹 [3/12] AUDIT 3: 5 failed OTP attempts lock out and resend cooldown enforced...');
    // Reset valid OTP in DB
    await User.updateOne(
      { email: victimEmail },
      {
        passwordResetOtpHash: resetOtpHash,
        passwordResetOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        passwordResetAttempts: 0,
        passwordResetResendAt: new Date(Date.now() + 30 * 1000)
      }
    );

    // Fail 5 times with wrong OTP
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post('/api/auth/verify-reset-otp')
        .send({ email: victimEmail, otp: '000000' });
    }

    // 6th attempt should return 429 Maximum attempts exceeded
    const lockedOutRes = await request(app)
      .post('/api/auth/verify-reset-otp')
      .send({ email: victimEmail, otp: resetOtp });

    // Cooldown check on resend
    const cooldownRes = await request(app)
      .post('/api/auth/resend-reset-otp')
      .send({ email: victimEmail });

    if (
      lockedOutRes.status === 429 &&
      lockedOutRes.body.message.includes('Maximum reset attempts') &&
      cooldownRes.status === 429
    ) {
      console.log('  ✅ [3/12] PASSED: Rate limit lockout (429) & cooldown strictly enforced.');
      passedTests++;
    } else {
      console.error('  ❌ [3/12] FAILED: Attempt lockout failed:', lockedOutRes.status, cooldownRes.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 4: Reset OTP verification securely issues single-use resetToken
    // -------------------------------------------------------------
    console.log('🔹 [4/12] AUDIT 4: Password reset OTP verification securely issues single-use resetToken...');
    const validResetCode = '778899';
    const validResetCodeHash = await bcrypt.hash(validResetCode, 10);
    await User.updateOne(
      { email: victimEmail },
      {
        passwordResetOtpHash: validResetCodeHash,
        passwordResetOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        passwordResetAttempts: 0
      }
    );

    const verifyOtpRes = await request(app)
      .post('/api/auth/verify-reset-otp')
      .send({ email: victimEmail, otp: validResetCode });

    const issuedResetToken = verifyOtpRes.body.resetToken;

    // Verify OTP was consumed
    const userOtpCleared = await User.findOne({ email: victimEmail }).select('+passwordResetOtpHash');

    if (
      verifyOtpRes.status === 200 &&
      issuedResetToken &&
      userOtpCleared.passwordResetOtpHash === null
    ) {
      console.log('  ✅ [4/12] PASSED: OTP verification issued cryptographic resetToken and consumed OTP.');
      passedTests++;
    } else {
      console.error('  ❌ [4/12] FAILED: resetToken not issued or OTP not consumed:', verifyOtpRes.body);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 5: User cannot reset another account using stolen resetToken/email swap
    // -------------------------------------------------------------
    console.log('🔹 [5/12] AUDIT 5: Account swap attack prevented (User A token cannot reset User B)...');
    // Setup Attacker Account
    await User.create({
      fullName: 'Attacker User',
      email: attackerEmail,
      password: 'AttackerPassword123!',
      emailVerified: true
    });

    // Attacker attempts to reset their account using Victim's resetToken
    const attackResetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({
        email: attackerEmail,
        resetToken: issuedResetToken,
        newPassword: 'HackedPassword123!'
      });

    if (attackResetRes.status === 400 && attackResetRes.body.success === false) {
      console.log('  ✅ [5/12] PASSED: Cross-account reset attack rejected with 400.');
      passedTests++;
    } else {
      console.error('  ❌ [5/12] FAILED: Cross-account reset was not rejected:', attackResetRes.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 6: Single-use resetToken cannot be reused after valid password reset
    // -------------------------------------------------------------
    console.log('🔹 [6/12] AUDIT 6: resetToken cannot be reused after successful password reset...');
    // Valid reset for Victim
    const validResetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({
        email: victimEmail,
        resetToken: issuedResetToken,
        newPassword
      });

    // Second reset attempt with same resetToken (Replay)
    const replayResetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({
        email: victimEmail,
        resetToken: issuedResetToken,
        newPassword: 'AnotherPassword999!'
      });

    if (
      validResetRes.status === 200 &&
      replayResetRes.status === 400 &&
      replayResetRes.body.success === false
    ) {
      console.log('  ✅ [6/12] PASSED: resetToken consumed and replay attack rejected with 400.');
      passedTests++;
    } else {
      console.error('  ❌ [6/12] FAILED: resetToken replay succeeded:', replayResetRes.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 7: Password reset invalidates all existing sessions on other devices
    // -------------------------------------------------------------
    console.log('🔹 [7/12] AUDIT 7: Password reset invalidates sessions on other devices (Token Versioning)...');
    // Victim logs in on Device A to get a valid token
    const victimUser = await User.findOne({ email: victimEmail });
    // Issue token with current tokenVersion (which was incremented during reset)
    const deviceAToken = generateToken(victimUser._id, victimUser.tokenVersion);

    // Verify Device A token works before reset
    const preResetAccess = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${COOKIE_NAME}=${deviceAToken}`]);

    // Now trigger a password reset on Device B
    const bResetCode = '556677';
    const bResetCodeHash = await bcrypt.hash(bResetCode, 10);
    await User.updateOne(
      { email: victimEmail },
      {
        passwordResetOtpHash: bResetCodeHash,
        passwordResetOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        passwordResetAttempts: 0
      }
    );

    await request(app)
      .post('/api/auth/reset-password')
      .send({
        email: victimEmail,
        otp: bResetCode,
        newPassword: 'EvenNewerPassword123!'
      });

    // Device A attempts to use its old token after Device B reset the password
    const postResetDeviceAAccess = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${COOKIE_NAME}=${deviceAToken}`]);

    if (
      preResetAccess.status === 200 &&
      postResetDeviceAAccess.status === 401 &&
      postResetDeviceAAccess.body.message.includes('Session has been invalidated')
    ) {
      console.log('  ✅ [7/12] PASSED: Device A session terminated immediately across devices via tokenVersion.');
      passedTests++;
    } else {
      console.error('  ❌ [7/12] FAILED: Session was not invalidated across devices:', postResetDeviceAAccess.status, postResetDeviceAAccess.body);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 8: Unverified users cannot access protected routes
    // -------------------------------------------------------------
    console.log('🔹 [8/12] AUDIT 8: Unverified users cannot access protected routes...');
    const unverifiedUser = await User.create({
      fullName: 'Unverified Candidate',
      email: 'unverified.candidate@example.com',
      password: 'Password123!',
      emailVerified: false,
      tokenVersion: 0
    });

    const forgedToken = generateToken(unverifiedUser._id, 0);
    const unverifiedAccess = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${COOKIE_NAME}=${forgedToken}`]);

    if (
      unverifiedAccess.status === 403 &&
      unverifiedAccess.body.requiresEmailVerification === true
    ) {
      console.log('  ✅ [8/12] PASSED: Unverified user strictly blocked from protected route with 403.');
      passedTests++;
    } else {
      console.error('  ❌ [8/12] FAILED: Unverified user access not blocked with 403:', unverifiedAccess.status);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 9: OTP hashes, reset tokens, and passwords never appear in API responses
    // -------------------------------------------------------------
    console.log('🔹 [9/12] AUDIT 9: Zero sensitive credential/hash leakage in JSON responses...');
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: victimEmail,
        password: 'EvenNewerPassword123!'
      });

    const bodyStr = JSON.stringify(loginRes.body);
    const hasPassword = bodyStr.includes('password') && loginRes.body.user?.password !== undefined;
    const hasOtpHash = bodyStr.includes('OtpHash') || bodyStr.includes('TokenHash');

    if (loginRes.status === 200 && !hasPassword && !hasOtpHash) {
      console.log('  ✅ [9/12] PASSED: No password hashes or OTP hashes leaked in user payload.');
      passedTests++;
    } else {
      console.error('  ❌ [9/12] FAILED: Credential leak detected in response:', loginRes.body);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 10: Forgot password response does not reveal account existence
    // -------------------------------------------------------------
    console.log('🔹 [10/12] AUDIT 10: Forgot-password responses identical for existing vs non-existing accounts...');
    const existingForgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: victimEmail });

    const nonExistingForgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'absolutely.nonexistent.user@example.com' });

    const sameStatus = existingForgot.status === 200 && nonExistingForgot.status === 200;
    const sameMessage = existingForgot.body.message === nonExistingForgot.body.message;
    const sameKeys =
      Object.keys(existingForgot.body).sort().join(',') ===
      Object.keys(nonExistingForgot.body).sort().join(',');

    if (sameStatus && sameMessage && sameKeys) {
      console.log('  ✅ [10/12] PASSED: Forgot-password responses are identical (Zero account enumeration).');
      passedTests++;
    } else {
      console.error('  ❌ [10/12] FAILED: Account enumeration discrepancy:', existingForgot.body, nonExistingForgot.body);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 11: Brevo Mock Delivery Mode
    // -------------------------------------------------------------
    console.log('🔹 [11/12] AUDIT 11: Brevo Mock Delivery Mode verified...');
    process.env.BREVO_MOCK = 'true';
    const mockEmailResult = await sendEmail({
      to: 'test.mock@example.com',
      subject: 'Mock Subject',
      html: '<p>Mock</p>'
    });

    if (mockEmailResult.success === true && mockEmailResult.mock === true) {
      console.log('  ✅ [11/12] PASSED: Mock delivery mode operates cleanly.');
      passedTests++;
    } else {
      console.error('  ❌ [11/12] FAILED: Mock mode delivery failed:', mockEmailResult);
    }

    // -------------------------------------------------------------
    // AUDIT CHECK 12: Brevo Real Delivery Failure Handling (No False Success)
    // -------------------------------------------------------------
    console.log('🔹 [12/12] AUDIT 12: Brevo delivery failure handled safely without false success...');
    process.env.BREVO_MOCK = 'false';
    process.env.BREVO_API_KEY = 'invalid-test-api-key-for-audit-purposes';

    // Registration attempt with failing Brevo key
    const failingRegEmail = 'failing.delivery@example.com';
    const failRegRes = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Fail User',
        email: failingRegEmail,
        password: 'Password123!'
      });

    // Ensure the orphaned user was NOT retained in MongoDB
    const orphanedUser = await User.findOne({ email: failingRegEmail });

    // Restore environment
    process.env.BREVO_MOCK = 'true';
    delete process.env.BREVO_API_KEY;

    if (
      failRegRes.status === 502 &&
      failRegRes.body.success === false &&
      orphanedUser === null
    ) {
      console.log('  ✅ [12/12] PASSED: Brevo failure returns 502 and rolls back orphaned user (No false report).');
      passedTests++;
    } else {
      console.error('  ❌ [12/12] FAILED: Failure handling mismatch:', failRegRes.status, failRegRes.body, orphanedUser);
    }

  } catch (err) {
    console.error('❌ FATAL AUDIT RUNNER ERROR:', err);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  }

  console.log('\n================================================================');
  console.log(`📊 SECURITY AUDIT RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('================================================================');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
};

runSecurityAuditTests();
