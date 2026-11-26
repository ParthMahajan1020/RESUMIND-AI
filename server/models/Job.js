import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote / Global',
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'internship', 'part_time', 'contract', 'freelance'],
      default: 'full_time',
      index: true,
    },
    experienceLevel: {
      type: String,
      enum: ['internship', 'entry_level', 'mid_level', 'senior_level', 'lead'],
      default: 'entry_level',
      index: true,
    },
    workplaceType: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      default: 'remote',
      index: true,
    },
    requiredSkills: [
      {
        type: String,
        trim: true,
      },
    ],
    applicationUrl: {
      type: String,
      trim: true,
      default: '',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      default: 'Community / Manual',
    },
    externalJobId: {
      type: String,
      trim: true,
      sparse: true,
      index: true,
    },
    postedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text', requiredSkills: 'text' });

const Job = mongoose.model('Job', jobSchema);

export default Job;
