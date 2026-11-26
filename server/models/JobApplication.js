import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    jobDescription: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    applicationUrl: {
      type: String,
      default: '',
    },
    resumeVersion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ResumeVersion',
      default: null,
    },
    coverLetter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ApplicationDocument',
      default: null,
    },
    status: {
      type: String,
      enum: ['INTERESTED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'],
      default: 'APPLIED',
      index: true,
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    interviewDates: [
      {
        roundName: {
          type: String,
          default: 'Interview',
        },
        date: {
          type: Date,
          required: true,
        },
        notes: String,
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
    recruiterContact: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    followUpDate: {
      type: Date,
      default: null,
      index: true,
    },
    salary: {
      amount: { type: Number, default: null },
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['yearly', 'monthly', 'hourly'], default: 'yearly' },
    },
    notes: {
      type: String,
      default: '',
    },
    history: [
      {
        previousStatus: String,
        newStatus: String,
        changedAt: {
          type: Date,
          default: Date.now,
        },
        note: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

jobApplicationSchema.index({ user: 1, status: 1, createdAt: -1 });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;
