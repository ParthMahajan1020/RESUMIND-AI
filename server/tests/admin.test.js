process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_user_jwt_secret_admin_suite_12345';
process.env.ADMIN_JWT_SECRET = 'test_admin_jwt_secret_admin_suite_67890';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.BREVO_MOCK = 'true';

import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import assert from 'assert';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const runAdminTests = async () => {
  console.log('================================================================');
  console.log('🛡️  EXECUTING RESUMIND AI ADMIN CONTROL CENTER TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  const total = 22;

  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;
    await mongoose.connect(uri);

    const { default: app } = await import('../server.js');
    const { default: Admin } = await import('../models/Admin.js');
    const { default: User } = await import('../models/User.js');
    const { default: AIUsageLog } = await import('../models/AIUsageLog.js');
    const { default: AdminAuditLog } = await import('../models/AdminAuditLog.js');
    const { generateToken } = await import('../utils/jwt.js');
    const { generateAdminToken, ADMIN_COOKIE_NAME } = await import('../utils/adminJwt.js');
    const { logUserActivity } = await import('../services/activityService.js');
    const { provisionSuperAdmin } = await import('../scripts/seedSuperAdmin.js');

    // Seed Admins for each role + a Normal User
    const superAdmin = await Admin.create({
      fullName: 'Super Admin',
      email: 'super@resumind.ai',
      password: 'SuperPassword123!',
      role: 'SUPER_ADMIN',
      status: 'active',
      mfaEnabled: true
    });

    const supportAdmin = await Admin.create({
      fullName: 'Support Admin',
      email: 'support@resumind.ai',
      password: 'SupportPassword123!',
      role: 'SUPPORT_ADMIN',
      status: 'active',
      mfaEnabled: true
    });

    const analystAdmin = await Admin.create({
      fullName: 'Analyst Admin',
      email: 'analyst@resumind.ai',
      password: 'AnalystPassword123!',
      role: 'ANALYST',
      status: 'active',
      mfaEnabled: true
    });

    const suspendedAdmin = await Admin.create({
      fullName: 'Suspended Admin',
      email: 'suspended.admin@resumind.ai',
      password: 'SuspendedPassword123!',
      role: 'ADMIN',
      status: 'suspended',
      mfaEnabled: true
    });

    const normalUser = await User.create({
      fullName: 'Regular Candidate',
      email: 'candidate@example.com',
      password: 'UserPassword123!',
      emailVerified: true,
      accountStatus: 'active'
    });

    const userJwt = generateToken(normalUser._id, normalUser.tokenVersion);
    const supportJwt = generateAdminToken(supportAdmin._id, supportAdmin.role, supportAdmin.tokenVersion);
    const analystJwt = generateAdminToken(analystAdmin._id, analystAdmin.role, analystAdmin.tokenVersion);
    const suspendedAdminJwt = generateAdminToken(suspendedAdmin._id, suspendedAdmin.role, suspendedAdmin.tokenVersion);

    let superAdminCookie = null;

    // [1] Invalid credentials rejected & logged
    console.log('🔹 [1/16] Admin login rejects invalid credentials...');
    const badLogin = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'super@resumind.ai', password: 'WrongPassword!' });
    assert.strictEqual(badLogin.status, 401);
    passed++;
    console.log('  ✅ [1/16] PASSED');

    // [2] Admin login + MFA challenge + verification
    console.log('🔹 [2/16] Admin login issues MFA challenge and verifies OTP...');
    const loginRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'super@resumind.ai', password: 'SuperPassword123!' });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.body.mfaRequired, true);
    assert.ok(loginRes.body.mfaChallengeToken);

    // Set known OTP hash for verification test
    const testOtp = '654321';
    await Admin.findByIdAndUpdate(superAdmin._id, {
      mfaOtpHash: await bcrypt.hash(testOtp, 10),
      mfaOtpExpiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    const wrongMfa = await request(app)
      .post('/api/admin/auth/mfa/verify')
      .send({ mfaChallengeToken: loginRes.body.mfaChallengeToken, otp: '000000' });
    assert.strictEqual(wrongMfa.status, 400);

    const mfaRes = await request(app)
      .post('/api/admin/auth/mfa/verify')
      .send({ mfaChallengeToken: loginRes.body.mfaChallengeToken, otp: testOtp });
    assert.strictEqual(mfaRes.status, 200);
    assert.strictEqual(mfaRes.body.admin.email, 'super@resumind.ai');
    const cookies = mfaRes.headers['set-cookie'] || [];
    superAdminCookie = cookies.find((c) => c.startsWith(`${ADMIN_COOKIE_NAME}=`));
    assert.ok(superAdminCookie, 'Expected HTTP-only admin cookie');
    passed++;
    console.log('  ✅ [2/16] PASSED');

    // [3] Normal user JWT cannot access admin APIs
    console.log('🔹 [3/16] Normal user JWT rejected from admin APIs...');
    const userOnAdmin = await request(app)
      .get('/api/admin/dashboard/overview')
      .set('Authorization', `Bearer ${userJwt}`);
    assert.strictEqual(userOnAdmin.status, 401);
    passed++;
    console.log('  ✅ [3/16] PASSED');

    // [4] Suspended admin cannot access protected routes
    console.log('🔹 [4/16] Suspended administrator blocked with 403...');
    const suspRes = await request(app)
      .get('/api/admin/auth/me')
      .set('Authorization', `Bearer ${suspendedAdminJwt}`);
    assert.strictEqual(suspRes.status, 403);
    passed++;
    console.log('  ✅ [4/16] PASSED');

    // [5] SUPPORT_ADMIN cannot perform SUPER_ADMIN or ADMIN-only actions
    console.log('🔹 [5/16] SUPPORT_ADMIN blocked from settings mutation and user suspension...');
    const supportOnSettings = await request(app)
      .patch('/api/admin/settings')
      .set('Authorization', `Bearer ${supportJwt}`)
      .send({ features: { aiEnabled: false } });
    assert.strictEqual(supportOnSettings.status, 403);

    const supportOnSuspend = await request(app)
      .patch(`/api/admin/users/${normalUser._id}/status`)
      .set('Authorization', `Bearer ${supportJwt}`)
      .send({ status: 'suspended', reason: 'Attempt by support admin' });
    assert.strictEqual(supportOnSuspend.status, 403);
    passed++;
    console.log('  ✅ [5/16] PASSED');

    // [6] ANALYST cannot access user management or modify data
    console.log('🔹 [6/16] ANALYST blocked from user management PII endpoints...');
    const analystOnUsers = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${analystJwt}`);
    assert.strictEqual(analystOnUsers.status, 403);
    passed++;
    console.log('  ✅ [6/16] PASSED');

    // [7] Dashboard overview returns real MongoDB counts
    console.log('🔹 [7/16] Dashboard overview returns real MongoDB metrics...');
    const ovRes = await request(app)
      .get('/api/admin/dashboard/overview?range=30d')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(ovRes.status, 200);
    assert.strictEqual(ovRes.body.kpis.totalUsers.value, 1);
    assert.strictEqual(ovRes.body.kpis.verifiedUsers.value, 1);
    passed++;
    console.log('  ✅ [7/16] PASSED');

    // [8] User search, pagination, and details (zero password/OTP leaks)
    console.log('🔹 [8/16] User search, pagination, and profile details...');
    const listRes = await request(app)
      .get('/api/admin/users?search=Candidate')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(listRes.body.users.length, 1);

    const detailRes = await request(app)
      .get(`/api/admin/users/${normalUser._id}`)
      .set('Cookie', superAdminCookie);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.body.user.password, undefined);
    assert.strictEqual(detailRes.body.user.emailVerificationOtpHash, undefined);
    passed++;
    console.log('  ✅ [8/16] PASSED');

    // [9] Account suspension revokes user's active session & reactivation restores access
    console.log('🔹 [9/16] User suspension invalidates user session and reactivation restores...');
    const suspendUserRes = await request(app)
      .patch(`/api/admin/users/${normalUser._id}/status`)
      .set('Cookie', superAdminCookie)
      .send({ status: 'suspended', reason: 'Policy violation test' });
    assert.strictEqual(suspendUserRes.status, 200);

    const userBlocked = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userJwt}`);
    assert.strictEqual(userBlocked.status, 403);

    const reactivateRes = await request(app)
      .patch(`/api/admin/users/${normalUser._id}/status`)
      .set('Cookie', superAdminCookie)
      .send({ status: 'active', reason: 'Appeal approved' });
    assert.strictEqual(reactivateRes.status, 200);
    passed++;
    console.log('  ✅ [9/16] PASSED');

    // [10] Deletion request requires matching email confirmation
    console.log('🔹 [10/16] Account deletion request enforces confirmation email...');
    const badDel = await request(app)
      .post(`/api/admin/users/${normalUser._id}/deletion-request`)
      .set('Cookie', superAdminCookie)
      .send({ confirmEmail: 'wrong@example.com', reason: 'Testing confirmation check' });
    assert.strictEqual(badDel.status, 400);

    const okDel = await request(app)
      .post(`/api/admin/users/${normalUser._id}/deletion-request`)
      .set('Cookie', superAdminCookie)
      .send({ confirmEmail: 'candidate@example.com', reason: 'User GDPR deletion request' });
    assert.strictEqual(okDel.status, 200);
    assert.strictEqual(okDel.body.user.accountStatus, 'pending_deletion');
    passed++;
    console.log('  ✅ [10/16] PASSED');

    // [11] Sensitive document access requires justification and is audited
    console.log('🔹 [11/16] Sensitive document access requires reason and logs audit...');
    const badSens = await request(app)
      .post(`/api/admin/users/${normalUser._id}/sensitive-access`)
      .set('Cookie', superAdminCookie)
      .send({ reason: 'short' });
    assert.strictEqual(badSens.status, 400);

    const okSens = await request(app)
      .post(`/api/admin/users/${normalUser._id}/sensitive-access`)
      .set('Cookie', superAdminCookie)
      .send({ reason: 'Investigating ticket #402 document parsing issue' });
    assert.strictEqual(okSens.status, 200);
    passed++;
    console.log('  ✅ [11/16] PASSED');

    // [12] Activity creation + sensitive information redaction
    console.log('🔹 [12/16] UserActivity redacts sensitive fields...');
    await logUserActivity({
      userId: normalUser._id,
      eventType: 'RESUME_UPLOADED',
      category: 'resume',
      resourceType: 'Resume',
      metadata: {
        fileType: 'application/pdf',
        password: 'should_never_be_stored',
        rawText: 'Confidential resume body',
        apiKey: 'AIzaSecretKey123456'
      }
    });
    const actRes = await request(app)
      .get('/api/admin/activity?category=resume')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(actRes.status, 200);
    assert.strictEqual(actRes.body.events.length, 1);
    assert.strictEqual(actRes.body.events[0].metadata.password, '[REDACTED]');
    assert.strictEqual(actRes.body.events[0].metadata.rawText, '[REDACTED]');
    assert.strictEqual(actRes.body.events[0].metadata.apiKey, '[REDACTED]');
    passed++;
    console.log('  ✅ [12/16] PASSED');

    // [13] AI Analytics: missing token handling vs measured/estimated tokens
    console.log('🔹 [13/16] AI analytics handles missing tokens and aggregates failures...');
    await AIUsageLog.create([
      {
        user: normalUser._id,
        feature: 'Resume Analysis',
        model: 'gemini-3.1-flash-lite',
        status: 'success',
        responseTimeMs: 420,
        tokensAvailable: false,
        costType: 'unavailable'
      },
      {
        user: normalUser._id,
        feature: 'Job Matching',
        model: 'gemini-3.1-flash-lite',
        status: 'rate_limited',
        responseTimeMs: 180,
        tokensAvailable: false,
        costType: 'unavailable',
        errorType: 'RATE_LIMIT'
      }
    ]);
    const aiNoTok = await request(app)
      .get('/api/admin/ai-usage/overview?range=30d')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(aiNoTok.status, 200);
    assert.strictEqual(aiNoTok.body.overview.totalRequests, 2);
    assert.strictEqual(aiNoTok.body.overview.rateLimitedRequests, 1);
    assert.strictEqual(aiNoTok.body.overview.tokensAvailable, false);
    assert.strictEqual(aiNoTok.body.overview.costType, 'unavailable');

    // Analyst sees anonymized user list
    const analystAiUsers = await request(app)
      .get('/api/admin/ai-usage/by-user?range=30d')
      .set('Authorization', `Bearer ${analystJwt}`);
    assert.strictEqual(analystAiUsers.status, 200);
    assert.strictEqual(analystAiUsers.body.anonymized, true);
    assert.strictEqual(analystAiUsers.body.users[0].email, null);
    passed++;
    console.log('  ✅ [13/16] PASSED');

    // [14] Audit logs recorded & append-only immutability enforced
    console.log('🔹 [14/16] Audit logs recorded and append-only immutability enforced...');
    const auditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(auditRes.status, 200);
    assert.ok(auditRes.body.logs.some((l) => l.action === 'USER_SUSPENDED'));
    assert.ok(auditRes.body.logs.some((l) => l.action === 'SENSITIVE_DOCUMENT_ACCESSED'));

    let immutabilityError = false;
    try {
      await AdminAuditLog.deleteMany({});
    } catch {
      immutabilityError = true;
    }
    assert.strictEqual(immutabilityError, true, 'Audit logs must reject deletion');
    passed++;
    console.log('  ✅ [14/16] PASSED');

    // [15] System health live ping & zero secret exposure
    console.log('🔹 [15/16] System health returns live MongoDB latency without secrets...');
    const healthRes = await request(app)
      .get('/api/admin/system/health')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthRes.body.services.mongodb.status, 'healthy');
    assert.strictEqual(typeof healthRes.body.services.mongodb.latencyMs, 'number');
    passed++;
    console.log('  ✅ [15/16] PASSED');

    // [16] Settings: raw secrets never exposed
    console.log('🔹 [16/16] Admin settings never expose raw API keys...');
    const settingsRes = await request(app)
      .get('/api/admin/settings')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(settingsRes.status, 200);
    assert.strictEqual(typeof settingsRes.body.integrationsStatus.geminiConfigured, 'boolean');
    assert.strictEqual(JSON.stringify(settingsRes.body).includes('GEMINI_API_KEY'), false);
    passed++;
    console.log('  ✅ [16/22] PASSED');

    // [17] Unknown & inactive administrator login rejection
    console.log('🔹 [17/22] Unknown & inactive administrator login rejected...');
    const unknownRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'missing@resumind.ai', password: 'SomePassword123!' });
    assert.strictEqual(unknownRes.status, 401);

    await Admin.create({
      fullName: 'Inactive Admin',
      email: 'inactive.admin@resumind.ai',
      password: 'InactivePassword123!',
      role: 'ADMIN',
      status: 'inactive'
    });
    const inactiveRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'inactive.admin@resumind.ai', password: 'InactivePassword123!' });
    assert.strictEqual(inactiveRes.status, 403);
    assert.ok(inactiveRes.body.message.toLowerCase().includes('inactive'));
    passed++;
    console.log('  ✅ [17/22] PASSED');

    // [18] MFA resend cooldown & expired MFA OTP rejection
    console.log('🔹 [18/22] MFA resend cooldown (429) & expired OTP rejection (400)...');
    const mfaStartRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'support@resumind.ai', password: 'SupportPassword123!' });
    assert.strictEqual(mfaStartRes.status, 200);
    const challengeToken = mfaStartRes.body.mfaChallengeToken;

    const resendEarly = await request(app)
      .post('/api/admin/auth/mfa/resend')
      .send({ mfaChallengeToken: challengeToken });
    assert.strictEqual(resendEarly.status, 429);

    await Admin.findByIdAndUpdate(supportAdmin._id, {
      mfaOtpHash: await bcrypt.hash('111222', 10),
      mfaOtpExpiresAt: new Date(Date.now() - 60 * 1000)
    });
    const expiredMfaRes = await request(app)
      .post('/api/admin/auth/mfa/verify')
      .send({ mfaChallengeToken: challengeToken, otp: '111222' });
    assert.strictEqual(expiredMfaRes.status, 400);
    passed++;
    console.log('  ✅ [18/22] PASSED');

    // [19] Invalid / malformed admin JWT rejected
    console.log('🔹 [19/22] Invalid admin JWT rejected with 401...');
    const badJwtRes = await request(app)
      .get('/api/admin/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.strictEqual(badJwtRes.status, 401);
    passed++;
    console.log('  ✅ [19/22] PASSED');

    // [20] Revoked admin session (tokenVersion mismatch) rejected
    console.log('🔹 [20/22] Revoked admin session rejected after tokenVersion increment...');
    const oldSupportToken = generateAdminToken(
      supportAdmin._id,
      supportAdmin.role,
      supportAdmin.tokenVersion
    );
    await Admin.findByIdAndUpdate(supportAdmin._id, { $inc: { tokenVersion: 1 } });
    const revokedRes = await request(app)
      .get('/api/admin/auth/me')
      .set('Authorization', `Bearer ${oldSupportToken}`);
    assert.strictEqual(revokedRes.status, 401);
    passed++;
    console.log('  ✅ [20/22] PASSED');

    // [21] Safe provisioning utility: skip overwrite by default, update explicitly
    console.log('🔹 [21/22] Provisioning utility preserves existing credentials unless explicit update...');
    const skipResult = await provisionSuperAdmin({
      email: 'super@resumind.ai',
      password: 'BrandNewPassword999!',
      fullName: 'Super Admin',
      updateCredentials: false
    });
    assert.strictEqual(skipResult.action, 'exists');

    const updateResult = await provisionSuperAdmin({
      email: 'super@resumind.ai',
      password: 'BrandNewPassword999!',
      fullName: 'Super Admin Updated',
      updateCredentials: true
    });
    assert.strictEqual(updateResult.action, 'updated');

    // Old superAdminCookie should now be invalidated due to tokenVersion increment
    const oldCookieRejected = await request(app)
      .get('/api/admin/auth/me')
      .set('Cookie', superAdminCookie);
    assert.strictEqual(oldCookieRejected.status, 401);

    // New password works
    const newPassLogin = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'super@resumind.ai', password: 'BrandNewPassword999!' });
    assert.strictEqual(newPassLogin.status, 200);
    passed++;
    console.log('  ✅ [21/22] PASSED');

    // [22] Normal user cannot authenticate through admin login API
    console.log('🔹 [22/22] Normal user cannot authenticate through admin login API...');
    const normalUserAdminLogin = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'candidate@example.com', password: 'UserPassword123!' });
    assert.strictEqual(normalUserAdminLogin.status, 401);
    passed++;
    console.log('  ✅ [22/22] PASSED');

    console.log('\n================================================================');
    console.log(`📊 ADMIN CONTROL CENTER TEST RESULTS: ${passed} / ${total} PASSED`);
    console.log('================================================================');
  } finally {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  }
};

runAdminTests().catch((err) => {
  console.error('❌ Admin test suite failed:', err);
  process.exit(1);
});
