import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema(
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
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    contentScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    structureScore: {
      type: Number,
      default: 75,
      min: 0,
      max: 100,
    },
    summary: {
      type: String,
      default: '',
    },
    skills: {
      technical: [{ type: String }],
      soft: [{ type: String }],
      missingRecommended: [{ type: String }],
    },
    sectionAnalysis: [
      {
        sectionName: { type: String, required: true },
        score: { type: Number, min: 0, max: 100 },
        feedback: { type: String, default: '' },
      },
    ],
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    suggestions: [
      {
        category: { type: String, default: 'General' },
        issue: { type: String, default: '' },
        recommendation: { type: String, default: '' },
        originalText: { type: String, default: '' },
        improvedText: { type: String, default: '' },
      },
    ],
    modelUsed: {
      type: String,
      default: 'gemini-3.8-flash',
    },
  },
  {
    timestamps: true,
  }
);

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);

export default ResumeAnalysis;
