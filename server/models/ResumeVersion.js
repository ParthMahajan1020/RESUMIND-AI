import mongoose from 'mongoose';

const resumeVersionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sourceResume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    versionName: {
      type: String,
      required: true,
      default: 'Primary Resume',
      trim: true,
    },
    targetRole: {
      type: String,
      default: 'Software Engineer',
      trim: true,
    },
    contactInformation: {
      fullName: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    professionalSummary: {
      type: String,
      default: '',
    },
    skills: [{ type: String }],
    experience: [
      {
        company: { type: String, default: '' },
        role: { type: String, default: '' },
        location: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        current: { type: Boolean, default: false },
        description: [{ type: String }],
      },
    ],
    education: [
      {
        institution: { type: String, default: '' },
        degree: { type: String, default: '' },
        fieldOfStudy: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
      },
    ],
    projects: [
      {
        title: { type: String, default: '' },
        technologies: [{ type: String }],
        link: { type: String, default: '' },
        description: [{ type: String }],
      },
    ],
    certifications: [
      {
        name: { type: String, default: '' },
        issuer: { type: String, default: '' },
        year: { type: String, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const ResumeVersion = mongoose.model('ResumeVersion', resumeVersionSchema);

export default ResumeVersion;
