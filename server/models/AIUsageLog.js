import mongoose from 'mongoose';

export const AI_FEATURES = [
  'Resume Analysis',
  'Job Matching',
  'Skill Assessment',
  'AI Interview',
  'Career Roadmap',
  'Recruiter Simulator',
  'Resume Studio',
  'Application Assistant',
  'Company Intelligence',
  'Job Discovery',
  'Other'
];

const aiUsageLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    feature: {
      type: String,
      enum: AI_FEATURES,
      required: true,
      default: 'Other',
      index: true
    },
    model: {
      type: String,
      required: true,
      default: 'unknown'
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'rate_limited'],
      required: true,
      index: true
    },
    responseTimeMs: {
      type: Number,
      required: true,
      min: 0
    },
    promptTokens: {
      type: Number,
      default: null
    },
    candidatesTokens: {
      type: Number,
      default: null
    },
    totalTokens: {
      type: Number,
      default: null
    },
    tokensAvailable: {
      type: Boolean,
      default: false
    },
    estimatedCostUsd: {
      type: Number,
      default: null
    },
    costType: {
      type: String,
      enum: ['measured', 'estimated', 'unavailable'],
      default: 'unavailable'
    },
    errorType: {
      type: String,
      default: null
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

aiUsageLogSchema.index({ createdAt: -1 });
aiUsageLogSchema.index({ feature: 1, createdAt: -1 });
aiUsageLogSchema.index({ user: 1, createdAt: -1 });
aiUsageLogSchema.index({ status: 1, createdAt: -1 });

const AIUsageLog = mongoose.model('AIUsageLog', aiUsageLogSchema);

export default AIUsageLog;
