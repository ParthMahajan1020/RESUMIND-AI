process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_user_jwt_prod_readiness_12345';
process.env.ADMIN_JWT_SECRET = 'test_admin_jwt_prod_readiness_67890';
process.env.CLIENT_URL = 'https://resumind-ai.vercel.app';
process.env.CORS_ORIGINS = 'https://preview.resumind-ai.vercel.app';
process.env.STORAGE_PROVIDER = 'gridfs';

import request from 'supertest';
import mongoose from 'mongoose';
import assert from 'assert';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const runProductionReadinessTests = async () => {
  console.log('================================================================');
  console.log('🚀 EXECUTING RESUMIND AI PRODUCTION READINESS TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  const total = 6;

  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    process.env.MONGODB_URI = uri;
    await mongoose.connect(uri);

    const { default: app } = await import('../server.js');
    const { default: User } = await import('../models/User.js');
    const { generateToken, getCookieOptions } = await import('../utils/jwt.js');
    const { getAdminCookieOptions } = await import('../utils/adminJwt.js');

    // [1] /health reports MongoDB readiness & security headers without secrets
    console.log('🔹 [1/6] GET /health reports live DB readiness and security headers...');
    const healthRes = await request(app).get('/health');
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthRes.body.status, 'healthy');
    assert.strictEqual(healthRes.body.database.connected, true);
    assert.strictEqual(healthRes.headers['x-content-type-options'], 'nosniff');
    assert.strictEqual(healthRes.headers['x-frame-options'], 'DENY');
    const bodyText = JSON.stringify(healthRes.body);
    assert.strictEqual(bodyText.includes('JWT_SECRET'), false);
    assert.strictEqual(bodyText.includes('MONGODB_URI'), false);
    passed++;
    console.log('  ✅ [1/6] PASSED');

    // [2] CORS allows configured Vercel origins with credentials & rejects unknown origin
    console.log('🔹 [2/6] CORS enforces exact allowed origins with credentials...');
    const allowedOriginRes = await request(app)
      .get('/health')
      .set('Origin', 'https://resumind-ai.vercel.app');
    assert.strictEqual(
      allowedOriginRes.headers['access-control-allow-origin'],
      'https://resumind-ai.vercel.app'
    );
    assert.strictEqual(allowedOriginRes.headers['access-control-allow-credentials'], 'true');

    const secondaryOriginRes = await request(app)
      .get('/health')
      .set('Origin', 'https://preview.resumind-ai.vercel.app');
    assert.strictEqual(
      secondaryOriginRes.headers['access-control-allow-origin'],
      'https://preview.resumind-ai.vercel.app'
    );

    const blockedOriginRes = await request(app)
      .get('/health')
      .set('Origin', 'https://evil-attacker.example.com');
    assert.strictEqual(blockedOriginRes.status, 500);
    assert.strictEqual(blockedOriginRes.headers['access-control-allow-origin'], undefined);
    passed++;
    console.log('  ✅ [2/6] PASSED');

    // [3] Cross-site production cookie configuration (Secure + SameSite=None + HttpOnly)
    console.log('🔹 [3/6] Production cookie options enforce HttpOnly, Secure, SameSite=None...');
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const userCookieOpts = getCookieOptions();
    const adminCookieOpts = getAdminCookieOptions();
    process.env.NODE_ENV = prevEnv;

    assert.strictEqual(userCookieOpts.httpOnly, true);
    assert.strictEqual(userCookieOpts.secure, true);
    assert.strictEqual(userCookieOpts.sameSite, 'none');

    assert.strictEqual(adminCookieOpts.httpOnly, true);
    assert.strictEqual(adminCookieOpts.secure, true);
    assert.strictEqual(adminCookieOpts.sameSite, 'none');
    passed++;
    console.log('  ✅ [3/6] PASSED');

    // [4] GridFS upload, authenticated download, and deletion cleanup
    console.log('🔹 [4/6] GridFS file upload, authenticated download, and deletion...');
    const user = await User.create({
      fullName: 'GridFS Candidate',
      email: 'gridfs@example.com',
      password: 'Password123!',
      emailVerified: true
    });
    const token = generateToken(user._id, user.tokenVersion);

    const samplePdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const uploadRes = await request(app)
      .post('/api/resume/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('resume', samplePdf, {
        filename: 'prod-test.pdf',
        contentType: 'application/pdf'
      });

    assert.strictEqual(uploadRes.status, 201);
    const resumeId = uploadRes.body.resume._id;

    const dlRes = await request(app)
      .get(`/api/resume/${resumeId}/download`)
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(dlRes.status, 200);
    assert.ok(dlRes.headers['content-disposition'].includes('prod-test.pdf'));

    // Other user cannot download
    const otherUser = await User.create({
      fullName: 'Other Candidate',
      email: 'other.gridfs@example.com',
      password: 'Password123!',
      emailVerified: true
    });
    const otherToken = generateToken(otherUser._id, otherUser.tokenVersion);
    const unauthDl = await request(app)
      .get(`/api/resume/${resumeId}/download`)
      .set('Authorization', `Bearer ${otherToken}`);
    assert.strictEqual(unauthDl.status, 404);

    // Owner deletes resume & GridFS blob
    const delRes = await request(app)
      .delete(`/api/resume/${resumeId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(delRes.status, 200);
    passed++;
    console.log('  ✅ [4/6] PASSED');

    // [5] Production error handler suppresses stack traces
    console.log('🔹 [5/6] Production mode suppresses internal stack traces in error responses...');
    process.env.NODE_ENV = 'production';
    const notFoundRes = await request(app).get('/api/non-existent-route-check');
    process.env.NODE_ENV = prevEnv;
    assert.strictEqual(notFoundRes.status, 404);
    assert.strictEqual(notFoundRes.body.stack, undefined);
    passed++;
    console.log('  ✅ [5/6] PASSED');

    // [6] /api/health also responds 200 with database status
    console.log('🔹 [6/6] GET /api/health returns database readiness...');
    const apiHealth = await request(app).get('/api/health');
    assert.strictEqual(apiHealth.status, 200);
    assert.strictEqual(apiHealth.body.database.connected, true);
    passed++;
    console.log('  ✅ [6/6] PASSED');

    console.log('\n================================================================');
    console.log(`📊 PRODUCTION READINESS TEST RESULTS: ${passed} / ${total} PASSED`);
    console.log('================================================================');
  } finally {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  }
};

runProductionReadinessTests().catch((err) => {
  console.error('❌ Production readiness test suite failed:', err);
  process.exit(1);
});
