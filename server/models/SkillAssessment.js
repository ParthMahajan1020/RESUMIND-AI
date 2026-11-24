import mongoose from 'mongoose';

const skillAssessmentSchema = new mongoose.Schema(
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
    skill: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    questions: [
      {
        id: { type: String, required: true },
        type: {
          type: String,
          enum: [
            'multiple_choice',
            'conceptual',
            'practical_problem',
            'scenario_based',
            'real_world',
          ],
          default: 'multiple_choice',
        },
        prompt: { type: String, required: true },
        options: [{ type: String }],
        correctAnswer: { type: String, required: true },
        evaluationCriteria: { type: String, default: '' },
      },
    ],
    answers: [
      {
        questionId: { type: String, required: true },
        userAnswer: { type: String, default: '' },
        isCorrect: { type: Boolean, default: false },
        score: { type: Number, min: 0, max: 100, default: 0 },
        feedback: { type: String, default: '' },
      },
    ],
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    proficiencyLevel: {
      type: String,
      enum: ['Beginner', 'Developing', 'Intermediate', 'Proficient', 'Advanced'],
      default: null,
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    recommendedTopics: [{ type: String }],
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'ABANDONED'],
      default: 'IN_PROGRESS',
      index: true,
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

// Compound index for querying user assessments by skill
skillAssessmentSchema.index({ user: 1, skill: 1, status: 1 });

const SkillAssessment = mongoose.model('SkillAssessment', skillAssessmentSchema);

export default SkillAssessment;
