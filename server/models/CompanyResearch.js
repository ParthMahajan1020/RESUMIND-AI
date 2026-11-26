import mongoose from 'mongoose';

const companyResearchSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    officialWebsite: {
      type: String,
      trim: true,
      default: '',
    },
    targetRole: {
      type: String,
      trim: true,
      default: '',
    },
    jobDescription: {
      type: String,
      default: '',
    },
    research: {
      overview: { type: String, default: '' },
      industry: { type: String, default: '' },
      foundedYear: { type: String, default: '' },
      headquarters: { type: String, default: '' },
      productsAndServices: [{ type: String }],
      technologiesUsed: [{ type: String }],
      businessModel: { type: String, default: '' },
      recentDevelopments: [{ type: String }],
      careersUrl: { type: String, default: '' },
      companyCulture: { type: String, default: '' },
      keyCompetitors: [{ type: String }],
    },
    sources: [
      {
        title: String,
        url: String,
        type: { type: String, default: 'official' },
      },
    ],
    interviewQuestions: {
      technical: [
        {
          question: String,
          context: String,
          focusArea: String,
        },
      ],
      behavioral: [
        {
          question: String,
          culturePrinciple: String,
        },
      ],
      hr: [
        {
          question: String,
          intent: String,
        },
      ],
      roleSpecific: [
        {
          question: String,
          objective: String,
        },
      ],
      reverseQuestionsToAskInterviewer: [
        {
          question: String,
          strategicPurpose: String,
        },
      ],
    },
    preparationChecklist: [
      {
        id: String,
        item: String,
        category: String,
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

companyResearchSchema.index({ user: 1, companyName: 1, createdAt: -1 });

const CompanyResearch = mongoose.model('CompanyResearch', companyResearchSchema);

export default CompanyResearch;
