import mongoose from 'mongoose';

const applicationDocumentSchema = new mongoose.Schema(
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
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    documentType: {
      type: String,
      enum: ['COVER_LETTER', 'RECRUITER_MESSAGE', 'APPLICATION_EMAIL', 'APPLICATION_ANSWER'],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    metadata: {
      tone: {
        type: String,
        enum: ['professional', 'friendly', 'concise', 'enthusiastic'],
        default: 'professional',
      },
      targetCompany: String,
      targetRole: String,
      applicationType: {
        type: String,
        enum: ['internship', 'full_time', 'graduate', 'custom'],
        default: 'full_time',
      },
      outreachType: {
        type: String,
        enum: ['linkedin_connection', 'recruiter_intro', 'internship_inquiry', 'application_followup', 'referral_request'],
      },
      questionPrompt: String,
      wordCount: Number,
    },
  },
  {
    timestamps: true,
  }
);

applicationDocumentSchema.index({ user: 1, documentType: 1, createdAt: -1 });

const ApplicationDocument = mongoose.model('ApplicationDocument', applicationDocumentSchema);

export default ApplicationDocument;
