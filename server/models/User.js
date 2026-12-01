import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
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
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false
    },
    profileImage: {
      type: String,
      default: ''
    },
    targetRole: {
      type: String,
      default: 'Full Stack Developer',
      trim: true
    },
    targetIndustry: {
      type: String,
      default: 'Technology / SaaS',
      trim: true
    },
    preferredLocations: {
      type: [String],
      default: ['Remote', 'Hybrid']
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Any'],
      default: 'Full-time'
    },
    experienceLevel: {
      type: String,
      enum: ['Internship', 'Entry-Level', 'Mid-Level', 'Senior-Level', 'Lead / Staff'],
      default: 'Mid-Level'
    },
    careerGoals: {
      type: String,
      default: 'Advance career, master modern full-stack architectures, and achieve target job readiness.',
      maxlength: 500
    },
    headline: {
      type: String,
      default: 'Full Stack Engineer & AI Specialist',
      trim: true
    },
    bio: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000
    },
    location: {
      type: String,
      default: 'San Francisco, CA',
      trim: true
    },
    portfolioWebsite: {
      type: String,
      default: '',
      trim: true
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true
    },
    claimedSkills: {
      type: [String],
      default: []
    },
    education: [
      {
        degree: { type: String, default: '' },
        school: { type: String, default: '' },
        year: { type: String, default: '' }
      }
    ],
    experience: [
      {
        title: { type: String, default: '' },
        company: { type: String, default: '' },
        period: { type: String, default: '' },
        description: { type: String, default: '' }
      }
    ],
    projects: [
      {
        name: { type: String, default: '' },
        tech: { type: String, default: '' },
        link: { type: String, default: '' },
        description: { type: String, default: '' }
      }
    ],
    certifications: [
      {
        name: { type: String, default: '' },
        issuer: { type: String, default: '' },
        year: { type: String, default: '' }
      }
    ],
    weeklyLearningHours: {
      type: Number,
      default: 5,
      min: 1,
      max: 60
    },
    notificationPreferences: {
      emailAlerts: { type: Boolean, default: true },
      interviewReminders: { type: Boolean, default: true },
      weeklyDigest: { type: Boolean, default: true }
    },
    themePreference: {
      type: String,
      enum: ['system', 'light', 'dark'],
      default: 'system'
    },
    // Email OTP Verification
    emailVerified: {
      type: Boolean,
      default: false
    },
    emailVerificationOtpHash: {
      type: String,
      select: false,
      default: null
    },
    emailVerificationOtpExpiresAt: {
      type: Date,
      default: null
    },
    emailVerificationAttempts: {
      type: Number,
      default: 0
    },
    emailVerificationResendAt: {
      type: Date,
      default: null
    },
    // Password Reset OTP & Token
    passwordResetOtpHash: {
      type: String,
      select: false,
      default: null
    },
    passwordResetOtpExpiresAt: {
      type: Date,
      default: null
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
      default: null
    },
    passwordResetTokenExpiresAt: {
      type: Date,
      default: null
    },
    passwordResetAttempts: {
      type: Number,
      default: 0
    },
    passwordResetResendAt: {
      type: Date,
      default: null
    },
    // Session Revocation & Token Versioning
    tokenVersion: {
      type: Number,
      default: 0
    },
    // Account Lifecycle & Administration
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'pending_deletion'],
      default: 'active'
    },
    suspendedAt: {
      type: Date,
      default: null
    },
    suspendedReason: {
      type: String,
      default: '',
      maxlength: 500
    },
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    },
    deletionRequestedAt: {
      type: Date,
      default: null
    },
    deletionReason: {
      type: String,
      default: '',
      maxlength: 500
    },
    deletionRequestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    },
    lastLoginAt: {
      type: Date,
      default: null
    },
    authSource: {
      type: String,
      default: 'email',
      trim: true
    },
    supportNotes: [
      {
        note: { type: String, required: true, maxlength: 1000 },
        adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
        adminEmail: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true
  }
);

userSchema.index({ accountStatus: 1, emailVerified: 1, createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });

// Hash password before saving (modern async Mongoose middleware without callback-style next)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password instance method
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    throw new Error('Password was not selected in query');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

// Never expose password hash, OTP hashes, reset tokens, or internal version key in JSON responses
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.emailVerificationOtpHash;
    delete ret.passwordResetOtpHash;
    delete ret.passwordResetTokenHash;
    delete ret.__v;
    return ret;
  }
});

const User = mongoose.model('User', userSchema);

export default User;
