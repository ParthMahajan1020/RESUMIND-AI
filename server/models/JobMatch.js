import mongoose from 'mongoose';

const jobMatchSchema = new mongoose.Schema(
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
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      default: '',
      trim: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    summary: {
      type: String,
      default: '',
    },
    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    partialMatches: [
      {
        skill: { type: String, required: true },
        reason: { type: String, default: '' },
      },
    ],
    experienceMatch: {
      score: { type: Number, default: 70, min: 0, max: 100 },
      assessment: { type: String, default: '' },
    },
    educationMatch: {
      score: { type: Number, default: 70, min: 0, max: 100 },
      assessment: { type: String, default: '' },
    },
    recommendations: [{ type: String }],
    modelUsed: {
      type: String,
      default: 'gemini-3.8-flash',
    },
  },
  {
    timestamps: true,
  }
);

const JobMatch = mongoose.model('JobMatch', jobMatchSchema);

export default JobMatch;
