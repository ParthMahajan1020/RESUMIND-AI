import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'APPLICATION_UPDATE',
        'INTERVIEW_REMINDER',
        'FOLLOW_UP',
        'ROADMAP_MILESTONE',
        'SKILL_REMINDER',
        'CAREER_RECOMMENDATION',
        'GENERAL',
      ],
      default: 'GENERAL',
    },
    link: {
      type: String,
      default: '/dashboard',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user + createdAt for fast paginated timeline queries
notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
