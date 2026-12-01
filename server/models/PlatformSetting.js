import mongoose from 'mongoose';

const modelPricingSchema = new mongoose.Schema(
  {
    modelPattern: { type: String, required: true },
    inputPer1MTokens: { type: Number, required: true, min: 0 },
    outputPer1MTokens: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const platformSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global'
    },
    aiPricing: {
      type: [modelPricingSchema],
      default: [
        {
          modelPattern: 'gemini-3.1-flash-lite',
          inputPer1MTokens: 0.075,
          outputPer1MTokens: 0.30
        },
        {
          modelPattern: 'gemini-3.5-flash-lite',
          inputPer1MTokens: 0.075,
          outputPer1MTokens: 0.30
        },
        {
          modelPattern: 'gemini-3.8-flash',
          inputPer1MTokens: 0.15,
          outputPer1MTokens: 0.60
        },
        {
          modelPattern: 'default',
          inputPer1MTokens: 0.10,
          outputPer1MTokens: 0.40
        }
      ]
    },
    security: {
      adminMfaRequired: { type: Boolean, default: true },
      adminSessionTimeoutHours: { type: Number, default: 12, min: 1, max: 72 },
      maxAdminLoginAttempts: { type: Number, default: 5, min: 3, max: 10 }
    },
    features: {
      allowRegistration: { type: Boolean, default: true },
      requireEmailVerification: { type: Boolean, default: true },
      aiEnabled: { type: Boolean, default: true }
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  {
    timestamps: true
  }
);

const PlatformSetting = mongoose.model('PlatformSetting', platformSettingSchema);

export default PlatformSetting;
