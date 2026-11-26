import mongoose from 'mongoose';

const recruiterReviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
      index: true,
    },
    jobMatch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobMatch',
      default: null,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry-Level', 'Mid-Level', 'Senior-Level', 'Lead / Staff', 'Internship'],
      default: 'Entry-Level',
    },
    jobDescription: {
      type: String,
      default: '',
    },
    recruiterScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    simulatedDecision: {
      type: String,
      enum: ['STRONG_SHORTLIST', 'SHORTLIST', 'NEEDS_IMPROVEMENT', 'UNLIKELY_TO_SHORTLIST'],
      required: true,
    },
    decisionReasoning: {
      type: String,
      default: '',
    },
    strengths: [
      {
        type: String,
      },
    ],
    weaknesses: [
      {
        type: String,
      },
    ],
    redFlags: [
      {
        type: String,
      },
    ],
    missingQualifications: [
      {
        type: String,
      },
    ],
    weakProjectDescriptions: [
      {
        projectTitle: String,
        critique: String,
        suggestion: String,
      },
    ],
    missingMeasurableAchievements: [
      {
        area: String,
        feedback: String,
      },
    ],
    rejectionReasons: [
      {
        type: String,
      },
    ],
    recommendations: [
      {
        category: String,
        action: String,
        impact: String,
      },
    ],
    detailedEvaluation: {
      resumeRelevanceScore: { type: Number, min: 0, max: 100 },
      technicalSkillsScore: { type: Number, min: 0, max: 100 },
      experienceScore: { type: Number, min: 0, max: 100 },
      projectsScore: { type: Number, min: 0, max: 100 },
      clarityAndAtsScore: { type: Number, min: 0, max: 100 },
      executiveSummary: String,
    },
  },
  {
    timestamps: true,
  }
);

recruiterReviewSchema.index({ user: 1, createdAt: -1 });

const RecruiterReview = mongoose.model('RecruiterReview', recruiterReviewSchema);

export default RecruiterReview;
