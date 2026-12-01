import SystemEvent from '../../models/SystemEvent.js';
import AIUsageLog from '../../models/AIUsageLog.js';
import { runLiveSystemHealthChecks } from '../../services/systemEventService.js';
import { parseDateRange, buildDateBuckets } from '../../utils/adminDateRange.js';

/**
 * @desc    Live system health checks
 * @route   GET /api/admin/system/health
 * @access  Protected Admin
 */
export const getSystemHealth = async (req, res, next) => {
  try {
    const checks = await runLiveSystemHealthChecks();
    const statuses = Object.values(checks).map((c) => c.status);
    const overallStatus = statuses.includes('unhealthy')
      ? 'unhealthy'
      : statuses.includes('degraded')
        ? 'degraded'
        : 'healthy';

    return res.status(200).json({
      success: true,
      overallStatus,
      checkedAt: new Date().toISOString(),
      services: checks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    System response-time & error-rate metrics
 * @route   GET /api/admin/system/metrics
 * @access  Protected Admin
 */
export const getSystemMetrics = async (req, res, next) => {
  try {
    const { start, end, useMonthlyBuckets, dateFormat, range } = parseDateRange(req.query);
    const buckets = buildDateBuckets(start, end, useMonthlyBuckets);

    const [aiLatencyAgg, eventAgg, uploadFailures, dbFailures] = await Promise.all([
      AIUsageLog.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            avgLatencyMs: { $avg: '$responseTimeMs' },
            errors: { $sum: { $cond: [{ $ne: ['$status', 'success'] }, 1, 0] } },
            total: { $sum: 1 }
          }
        }
      ]),
      SystemEvent.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            errorCount: {
              $sum: { $cond: [{ $in: ['$severity', ['error', 'critical']] }, 1, 0] }
            },
            warningCount: {
              $sum: { $cond: [{ $eq: ['$severity', 'warning'] }, 1, 0] }
            }
          }
        }
      ]),
      SystemEvent.countDocuments({
        createdAt: { $gte: start, $lte: end },
        service: 'upload',
        severity: { $in: ['error', 'critical'] }
      }),
      SystemEvent.countDocuments({
        createdAt: { $gte: start, $lte: end },
        service: 'mongodb',
        severity: { $in: ['error', 'critical'] }
      })
    ]);

    const aiMap = new Map(aiLatencyAgg.map((a) => [a._id, a]));
    const evMap = new Map(eventAgg.map((e) => [e._id, e]));

    const series = buckets.map((date) => {
      const ai = aiMap.get(date);
      const ev = evMap.get(date);
      const total = ai?.total || 0;
      const errors = ai?.errors || 0;
      return {
        date,
        avgLatencyMs: ai?.avgLatencyMs ? Math.round(ai.avgLatencyMs) : 0,
        aiErrorRate: total > 0 ? Number(((errors / total) * 100).toFixed(2)) : 0,
        systemErrors: ev?.errorCount || 0,
        systemWarnings: ev?.warningCount || 0
      };
    });

    return res.status(200).json({
      success: true,
      range,
      summary: {
        uploadFailures,
        dbFailures
      },
      series
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Paginated recent system events
 * @route   GET /api/admin/system/events
 * @access  Protected Admin
 */
export const getSystemEvents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.service) filter.service = req.query.service;
    if (req.query.severity) filter.severity = req.query.severity;

    const [events, total] = await Promise.all([
      SystemEvent.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      SystemEvent.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      events,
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
