import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import { logAdminAudit } from '../services/auditService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Safe & Explicit Administrator Provisioning / Credential Update Utility
 *
 * Usage:
 *   npm --prefix server run seed:admin                  -> Create initial SUPER_ADMIN (skips if exists)
 *   npm --prefix server run admin:update-credentials     -> Explicitly update existing SUPER_ADMIN credentials
 */
export const provisionSuperAdmin = async ({
  email,
  password,
  fullName = 'Platform Super Admin',
  updateCredentials = false
}) => {
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('A valid ADMIN_SEED_EMAIL is required.');
  }
  if (!password || password.length < 10) {
    throw new Error('ADMIN_SEED_PASSWORD is required and must be at least 10 characters.');
  }

  const existing = await Admin.findOne({ email: normalizedEmail });

  if (!existing) {
    const admin = await Admin.create({
      fullName: (fullName || 'Platform Super Admin').trim(),
      email: normalizedEmail,
      password,
      role: 'SUPER_ADMIN',
      status: 'active',
      mfaEnabled: true
    });

    await logAdminAudit({
      admin: admin._id,
      adminEmail: admin.email,
      adminRole: admin.role,
      action: 'ADMIN_SEEDED',
      targetResource: 'Admin',
      targetId: admin._id,
      result: 'success',
      reason: 'Initial SUPER_ADMIN provisioned via CLI seed script'
    });

    return { action: 'created', admin };
  }

  if (!updateCredentials) {
    return { action: 'exists', admin: existing };
  }

  // Explicit credential update requested
  existing.fullName = (fullName || existing.fullName).trim();
  existing.password = password; // Hashed by Admin pre-save hook
  existing.role = 'SUPER_ADMIN';
  existing.status = 'active';
  existing.mfaEnabled = true;
  existing.tokenVersion = (existing.tokenVersion || 0) + 1;
  await existing.save();

  await logAdminAudit({
    admin: existing._id,
    adminEmail: existing.email,
    adminRole: existing.role,
    action: 'ADMIN_CREDENTIALS_UPDATED',
    targetResource: 'Admin',
    targetId: existing._id,
    result: 'success',
    reason: 'Explicit SUPER_ADMIN credential update via CLI utility; previous sessions revoked'
  });

  return { action: 'updated', admin: existing };
};

const runCli = async () => {
  const updateCredentials = process.argv.includes('--update-credentials');

  if (!process.env.MONGODB_URI) {
    console.error('❌ Error: MONGODB_URI is not configured in server/.env');
    process.exit(1);
  }
  if (!process.env.ADMIN_JWT_SECRET && !process.env.JWT_SECRET) {
    console.error('❌ Error: ADMIN_JWT_SECRET (or JWT_SECRET) is not configured in server/.env');
    process.exit(1);
  }

  await connectDB();
  console.log(`📦 Connected to MongoDB database: ${mongoose.connection.name}`);

  let email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  let password = process.env.ADMIN_SEED_PASSWORD;
  let fullName = process.env.ADMIN_SEED_NAME?.trim() || 'Platform Super Admin';

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!fullName || fullName === 'Platform Super Admin') {
        const enteredName = await rl.question('Super Admin Full Name [Platform Super Admin]: ');
        if (enteredName.trim()) fullName = enteredName.trim();
      }
      if (!email) {
        email = (await rl.question('Super Admin Email: ')).trim().toLowerCase();
      }
      if (!password) {
        password = await rl.question('Super Admin Password (min 10 chars): ');
      }
    } finally {
      rl.close();
    }
  }

  const result = await provisionSuperAdmin({
    email,
    password,
    fullName,
    updateCredentials
  });

  if (result.action === 'created') {
    console.log(
      `✅ SUPER_ADMIN created: ${result.admin.email} (Role: ${result.admin.role}, Status: ${result.admin.status})`
    );
  } else if (result.action === 'updated') {
    console.log(
      `🔄 SUPER_ADMIN credentials updated: ${result.admin.email} (Role: ${result.admin.role}, Status: ${result.admin.status}, Active sessions revoked)`
    );
  } else {
    console.log(
      `ℹ️  Administrator already exists: ${result.admin.email} (Role: ${result.admin.role}, Status: ${result.admin.status}).`
    );
    console.log(
      '   Existing credentials were NOT overwritten. To update credentials explicitly, run:'
    );
    console.log('   npm --prefix server run admin:update-credentials');
  }

  await mongoose.disconnect();
  process.exit(0);
};

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  runCli().catch(async (err) => {
    console.error('❌ Provisioning failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  });
}
