import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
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
      default: null,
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
    experienceLevel: {
      type: String,
      enum: ['Entry-Level', 'Mid-Level', 'Senior', 'Lead / Staff'],
      default: 'Mid-Level',
    },
    interviewType: {
      type: String,
      enum: ['Technical', 'HR', 'Behavioral', 'Resume-Based', 'Mixed'],
      default: 'Technical',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Moderate', 'Hard'],
      default: 'Moderate',
    },
    targetQuestionCount: {
      type: Number,
      default: 5,
      min: 3,
      max: 10,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    exchanges: [
      {
        questionNumber: { type: Number, required: true },
        question: { type: String, required: true },
        category: { type: String, default: 'technical' },
        candidateAnswer: { type: String, default: '' },
        answeredAt: { type: Date, default: null },
      },
    ],
    evaluation: {
      overallScore: { type: Number, min: 0, max: 100 },
      technicalScore: { type: Number, min: 0, max: 100 },
      communicationScore: { type: Number, min: 0, max: 100 },
      problemSolvingScore: { type: Number, min: 0, max: 100 },
      summary: { type: String, default: '' },
      strongAnswers: [{ type: String }],
      weakAnswers: [{ type: String }],
      suggestedImprovedAnswers: [
        {
          question: { type: String },
          candidateResponse: { type: String },
          betterModelResponse: { type: String },
        },
      ],
      areasRequiringImprovement: [{ type: String }],
      recommendedPreparationTopics: [{ type: String }],
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'ABANDONED'],
      default: 'IN_PROGRESS',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ user: 1, status: 1, createdAt: -1 });

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
