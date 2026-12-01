import mongoose from 'mongoose';

const adminAuditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
      index: true
    },
    adminEmail: {
      type: String,
      default: ''
    },
    adminRole: {
      type: String,
      default: ''
    },
    action: {
      type: String,
      required: true,
      index: true
    },
    targetResource: {
      type: String,
      required: true
    },
    targetId: {
      type: String,
      default: null
    },
    result: {
      type: String,
      enum: ['success', 'failure', 'denied'],
      required: true
    },
    reason: {
      type: String,
      default: ''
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

adminAuditLogSchema.index({ createdAt: -1 });
adminAuditLogSchema.index({ admin: 1, createdAt: -1 });
adminAuditLogSchema.index({ action: 1, createdAt: -1 });

// Enforce append-only immutability from the application layer
const preventModification = function () {
  throw new Error('AdminAuditLog records are append-only and cannot be modified or deleted.');
};

adminAuditLogSchema.pre('updateOne', preventModification);
adminAuditLogSchema.pre('updateMany', preventModification);
adminAuditLogSchema.pre('findOneAndUpdate', preventModification);
adminAuditLogSchema.pre('deleteOne', preventModification);
adminAuditLogSchema.pre('deleteMany', preventModification);
adminAuditLogSchema.pre('findOneAndDelete', preventModification);

const AdminAuditLog = mongoose.model('AdminAuditLog', adminAuditLogSchema);

export default AdminAuditLog;
