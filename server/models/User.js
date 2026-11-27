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
    }
  },
  {
    timestamps: true
  }
);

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

// Never expose password hash or internal version key in JSON responses
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

const User = mongoose.model('User', userSchema);

export default User;
