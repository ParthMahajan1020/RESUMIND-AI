import mongoose from 'mongoose';
import UserActivity from '../../models/UserActivity.js';
import User from '../../models/User.js';

/**
 * @desc    Global User Activity Feed with filters, search, and pagination
 * @route   GET /api/admin/activity
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const listActivityEvents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const skip = (page - 1) * limit;

    const { category, eventType, outcome, userId, search, startDate, endDate } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (eventType) filter.eventType = eventType;
    if (outcome) filter.outcome = outcome;
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      filter.user = userId;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchedUsers = await User.find({
        $or: [{ fullName: regex }, { email: regex }]
      })
        .select('_id')
        .limit(50)
        .lean();

      const matchedUserIds = matchedUsers.map((u) => u._id);
      filter.$or = [
        { eventType: regex },
        { resourceType: regex },
        ...(matchedUserIds.length ? [{ user: { $in: matchedUserIds } }] : [])
      ];
    }

    const [events, total, categoryBreakdown] = await Promise.all([
      UserActivity.find(filter)
        .populate('user', 'fullName email accountStatus emailVerified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserActivity.countDocuments(filter),
      UserActivity.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    return res.status(200).json({
      success: true,
      events,
      categoryBreakdown: categoryBreakdown.map((c) => ({
        category: c._id,
        count: c.count
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Single activity event detail
 * @route   GET /api/admin/activity/:id
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const getActivityEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Activity event not found' });
    }

    const event = await UserActivity.findById(id)
      .populate('user', 'fullName email accountStatus emailVerified')
      .lean();

    if (!event) {
      return res.status(404).json({ success: false, message: 'Activity event not found' });
    }

    return res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};
