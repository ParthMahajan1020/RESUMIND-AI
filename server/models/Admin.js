import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN', 'ANALYST'];

const adminLoginHistorySchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    outcome: {
      type: String,
      enum: ['success', 'failed', 'mfa_pending', 'mfa_failed'],
      required: true
    },
    reason: { type: String, default: '' }
  },
  { _id: false }
);

const adminSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters long'],
      maxlength: [100, 'Full name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [10, 'Administrator password must be at least 10 characters long'],
      select: false
    },
    avatar: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      required: true,
      default: 'ANALYST'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active'
    },
    mfaEnabled: {
      type: Boolean,
      default: true
    },
    mfaMethod: {
      type: String,
      enum: ['email_otp'],
      default: 'email_otp'
    },
    mfaOtpHash: {
      type: String,
      select: false,
      default: null
    },
    mfaOtpExpiresAt: {
      type: Date,
      default: null
    },
    mfaAttempts: {
      type: Number,
      default: 0
    },
    mfaResendAt: {
      type: Date,
      default: null
    },
    mfaPendingTokenHash: {
      type: String,
      select: false,
      default: null
    },
    mfaPendingExpiresAt: {
      type: Date,
      default: null
    },
    tokenVersion: {
      type: Number,
      default: 0
    },
    lastLoginAt: {
      type: Date,
      default: null
    },
    lastLoginIp: {
      type: String,
      default: ''
    },
    loginHistory: {
      type: [adminLoginHistorySchema],
      default: []
    },
    notificationPreferences: {
      securityAlerts: { type: Boolean, default: true },
      systemHealthAlerts: { type: Boolean, default: true },
      dailyDigest: { type: Boolean, default: false }
    },
    themePreference: {
      type: String,
      enum: ['system', 'light', 'dark'],
      default: 'system'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  {
    timestamps: true
  }
);

adminSchema.index({ role: 1, status: 1 });

adminSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

adminSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    throw new Error('Password was not selected in query');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

adminSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.mfaOtpHash;
    delete ret.mfaPendingTokenHash;
    delete ret.__v;
    return ret;
  }
});

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
