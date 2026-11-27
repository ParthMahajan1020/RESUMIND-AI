import Notification from '../models/Notification.js';

/**
 * Helper to programmatically create a notification
 */
export const createNotification = async ({
  userId,
  title,
  message,
  type = 'GENERAL',
  link = '/dashboard',
  priority = 'MEDIUM',
}) => {
  try {
    return await Notification.create({
      user: userId,
      title,
      message,
      type,
      link,
      priority,
    });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};

/**
 * @desc    Get user notifications (paginated + unread count)
 * @route   GET /api/notifications
 * @access  Private
 */
export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit, 10) || 20;
    const page = parseInt(req.query.page, 10) || 1;
    const skip = (page - 1) * limit;

    let count = await Notification.countDocuments({ user: userId });

    // Seed default starter notifications if first time
    if (count === 0) {
      const seedNotifications = [
        {
          user: userId,
          title: 'Welcome to RESUMIND AI',
          message: 'Upload your first resume to unlock AI analysis, recruiter simulations, and skill verification.',
          type: 'GENERAL',
          link: '/dashboard',
          priority: 'MEDIUM',
          isRead: false,
        },
        {
          user: userId,
          title: 'Recruiter Screening Lab Active',
          message: 'Test your resume against real hiring benchmarks with the AI Recruiter Simulator.',
          type: 'CAREER_RECOMMENDATION',
          link: '/recruiter-simulator',
          priority: 'HIGH',
          isRead: false,
        },
        {
          user: userId,
          title: 'Explore Verified Tech Openings',
          message: 'Discover vetted software jobs and calculate automated match compatibility.',
          type: 'APPLICATION_UPDATE',
          link: '/jobs',
          priority: 'LOW',
          isRead: true,
        },
      ];
      await Notification.insertMany(seedNotifications);
      count = seedNotifications.length;
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments({ user: userId, isRead: false }),
    ]);

    res.status(200).json({
      success: true,
      count: notifications.length,
      total: count,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or access denied',
      });
    }

    notification.isRead = true;
    await notification.save();

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      unreadCount,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all user notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private
 */
export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a notification
 * @route   DELETE /api/notifications/:id
 * @access  Private
 */
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or access denied',
      });
    }

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};
