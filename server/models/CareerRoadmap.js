import mongoose from 'mongoose';

const careerRoadmapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    currentLevel: {
      type: String,
      default: 'Mid-Level',
    },
    currentSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    goals: {
      type: String,
      default: '',
    },
    weeklyStudyHours: {
      type: Number,
      default: 10,
    },
    estimatedDuration: {
      type: String,
      default: '16 weeks',
    },
    totalPhases: {
      type: Number,
      default: 4,
    },
    overallProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    phases: [
      {
        phaseNumber: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        estimatedWeeks: { type: Number, default: 4 },
        skills: [{ type: String }],
        topics: [
          {
            name: { type: String, required: true },
            completed: { type: Boolean, default: false },
            completedAt: { type: Date, default: null },
          },
        ],
        practicalProjects: [
          {
            title: { type: String, required: true },
            description: { type: String, default: '' },
            deliverables: [{ type: String }],
            completed: { type: Boolean, default: false },
            completedAt: { type: Date, default: null },
          },
        ],
        resources: [
          {
            title: { type: String, required: true },
            platform: { type: String, default: 'Official Documentation' },
            type: {
              type: String,
              enum: ['documentation', 'interactive', 'article', 'tutorial'],
              default: 'documentation',
            },
            url: { type: String, default: '' },
            relatedSkill: { type: String, default: '' },
            explanation: { type: String, default: '' },
          },
        ],
        milestones: [
          {
            id: { type: String, required: true },
            title: { type: String, required: true },
            criteria: { type: String, default: '' },
            completed: { type: Boolean, default: false },
            completedAt: { type: Date, default: null },
          },
        ],
        notes: { type: String, default: '' },
      },
    ],
    status: {
      type: String,
      enum: ['ACTIVE', 'COMPLETED', 'ARCHIVED'],
      default: 'ACTIVE',
      index: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

careerRoadmapSchema.index({ user: 1, status: 1 });

const CareerRoadmap = mongoose.model('CareerRoadmap', careerRoadmapSchema);

export default CareerRoadmap;
