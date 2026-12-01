import mongoose from 'mongoose';

export const USER_ACTIVITY_EVENTS = [
  'USER_REGISTERED',
  'EMAIL_VERIFIED',
  'USER_LOGGED_IN',
  'USER_LOGGED_OUT',
  'RESUME_UPLOADED',
  'RESUME_ANALYSIS_GENERATED',
  'JOB_MATCH_GENERATED',
  'SKILL_ASSESSMENT_STARTED',
  'SKILL_ASSESSMENT_COMPLETED',
  'AI_INTERVIEW_STARTED',
  'AI_INTERVIEW_COMPLETED',
  'CAREER_ROADMAP_GENERATED',
  'ROADMAP_MILESTONE_COMPLETED',
  'RESUME_VERSION_CREATED',
  'JOB_SAVED',
  'APPLICATION_CREATED',
  'APPLICATION_STATUS_CHANGED',
  'RECRUITER_REVIEW_GENERATED',
  'COMPANY_RESEARCH_GENERATED',
  'APPLICATION_DOCUMENT_GENERATED'
];

export const ACTIVITY_CATEGORIES = [
  'auth',
  'resume',
  'ai',
  'jobs',
  'career',
  'application'
];

const userActivitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    eventType: {
      type: String,
      enum: USER_ACTIVITY_EVENTS,
      required: true,
      index: true
    },
    category: {
      type: String,
      enum: ACTIVITY_CATEGORIES,
      required: true,
      index: true
    },
    resourceType: {
      type: String,
      default: ''
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    outcome: {
      type: String,
      enum: ['success', 'failure', 'pending'],
      default: 'success'
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

userActivitySchema.index({ createdAt: -1 });
userActivitySchema.index({ user: 1, createdAt: -1 });
userActivitySchema.index({ eventType: 1, createdAt: -1 });
userActivitySchema.index({ category: 1, createdAt: -1 });

const UserActivity = mongoose.model('UserActivity', userActivitySchema);

export default UserActivity;
