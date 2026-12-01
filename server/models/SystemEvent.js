import mongoose from 'mongoose';

const systemEventSchema = new mongoose.Schema(
  {
    service: {
      type: String,
      enum: ['api', 'mongodb', 'gemini', 'brevo', 'upload', 'auth', 'system'],
      required: true,
      index: true
    },
    severity: {
      type: String,
      enum: ['info', 'warning', 'error', 'critical'],
      required: true,
      default: 'info',
      index: true
    },
    eventType: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    latencyMs: {
      type: Number,
      default: null
    },
    statusCode: {
      type: Number,
      default: null
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

systemEventSchema.index({ createdAt: -1 });
systemEventSchema.index({ service: 1, severity: 1, createdAt: -1 });

const SystemEvent = mongoose.model('SystemEvent', systemEventSchema);

export default SystemEvent;
