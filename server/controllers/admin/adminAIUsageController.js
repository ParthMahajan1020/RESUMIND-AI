import AIUsageLog from '../../models/AIUsageLog.js';
import PlatformSetting from '../../models/PlatformSetting.js';
import { parseDateRange, buildDateBuckets } from '../../utils/adminDateRange.js';

/**
 * @desc    AI Intelligence Overview metrics
 * @route   GET /api/admin/ai-usage/overview
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getAIUsageOverview = async (req, res, next) => {
  try {
    const { start, end, range } = parseDateRange(req.query);
    const match = { createdAt: { $gte: start, $lte: end } };

    const [summary, distinctUsers, settings] = await Promise.all([
      AIUsageLog.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalRequests: { $sum: 1 },
            successfulRequests: {
              $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
            },
            failedRequests: {
              $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
            },
            rateLimitedRequests: {
              $sum: { $cond: [{ $eq: ['$status', 'rate_limited'] }, 1, 0] }
            },
            avgResponseTimeMs: { $avg: '$responseTimeMs' },
            totalTokens: {
              $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$totalTokens', 0] }, 0] }
            },
            promptTokens: {
              $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$promptTokens', 0] }, 0] }
            },
            candidatesTokens: {
              $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$candidatesTokens', 0] }, 0] }
            },
            logsWithTokens: {
              $sum: { $cond: ['$tokensAvailable', 1, 0] }
            },
            estimatedCostUsd: {
              $sum: { $ifNull: ['$estimatedCostUsd', 0] }
            },
            logsWithCost: {
              $sum: { $cond: [{ $ne: ['$estimatedCostUsd', null] }, 1, 0] }
            }
          }
        }
      ]),
      AIUsageLog.distinct('user', { ...match, user: { $ne: null } }),
      PlatformSetting.findOne({ key: 'global' }).lean()
    ]);

    const stats = summary[0] || {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      rateLimitedRequests: 0,
      avgResponseTimeMs: null,
      totalTokens: 0,
      promptTokens: 0,
      candidatesTokens: 0,
      logsWithTokens: 0,
      estimatedCostUsd: 0,
      logsWithCost: 0
    };

    const totalFailed = stats.failedRequests + stats.rateLimitedRequests;
    const errorRate =
      stats.totalRequests > 0
        ? Number(((totalFailed / stats.totalRequests) * 100).toFixed(2))
        : 0;
    const requestsPerUser =
      distinctUsers.length > 0
        ? Number((stats.totalRequests / distinctUsers.length).toFixed(2))
        : 0;

    return res.status(200).json({
      success: true,
      range,
      overview: {
        totalRequests: stats.totalRequests,
        successfulRequests: stats.successfulRequests,
        failedRequests: totalFailed,
        rateLimitedRequests: stats.rateLimitedRequests,
        errorRate,
        avgResponseTimeMs:
          stats.avgResponseTimeMs !== null ? Math.round(stats.avgResponseTimeMs) : null,
        activeAIUsers: distinctUsers.length,
        requestsPerUser,
        tokensAvailable: stats.logsWithTokens > 0,
        totalTokens: stats.logsWithTokens > 0 ? stats.totalTokens : null,
        promptTokens: stats.logsWithTokens > 0 ? stats.promptTokens : null,
        candidatesTokens: stats.logsWithTokens > 0 ? stats.candidatesTokens : null,
        costAvailable: stats.logsWithCost > 0,
        costType: stats.logsWithCost > 0 ? 'estimated' : 'unavailable',
        estimatedCostUsd:
          stats.logsWithCost > 0 ? Number(stats.estimatedCostUsd.toFixed(6)) : null
      },
      pricingConfig: settings?.aiPricing || []
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI requests, tokens, latency, and cost trends over time
 * @route   GET /api/admin/ai-usage/trends
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getAIUsageTrends = async (req, res, next) => {
  try {
    const { start, end, useMonthlyBuckets, dateFormat, range } = parseDateRange(req.query);
    const buckets = buildDateBuckets(start, end, useMonthlyBuckets);

    const agg = await AIUsageLog.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          totalRequests: { $sum: 1 },
          successfulRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
          },
          failedRequests: {
            $sum: { $cond: [{ $ne: ['$status', 'success'] }, 1, 0] }
          },
          avgResponseTimeMs: { $avg: '$responseTimeMs' },
          totalTokens: {
            $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$totalTokens', 0] }, 0] }
          },
          logsWithTokens: {
            $sum: { $cond: ['$tokensAvailable', 1, 0] }
          },
          estimatedCostUsd: {
            $sum: { $ifNull: ['$estimatedCostUsd', 0] }
          }
        }
      }
    ]);

    const map = new Map(agg.map((a) => [a._id, a]));
    const series = buckets.map((date) => {
      const row = map.get(date);
      return {
        date,
        totalRequests: row?.totalRequests || 0,
        successfulRequests: row?.successfulRequests || 0,
        failedRequests: row?.failedRequests || 0,
        avgResponseTimeMs: row?.avgResponseTimeMs ? Math.round(row.avgResponseTimeMs) : 0,
        totalTokens: row?.logsWithTokens > 0 ? row.totalTokens : 0,
        estimatedCostUsd: row ? Number(row.estimatedCostUsd.toFixed(6)) : 0
      };
    });

    return res.status(200).json({
      success: true,
      range,
      series
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI usage aggregated by feature category
 * @route   GET /api/admin/ai-usage/by-feature
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getAIUsageByFeature = async (req, res, next) => {
  try {
    const { start, end, range } = parseDateRange(req.query);

    const features = await AIUsageLog.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: '$feature',
          totalRequests: { $sum: 1 },
          successfulRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
          },
          failedRequests: {
            $sum: { $cond: [{ $ne: ['$status', 'success'] }, 1, 0] }
          },
          avgResponseTimeMs: { $avg: '$responseTimeMs' },
          totalTokens: {
            $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$totalTokens', 0] }, 0] }
          },
          logsWithTokens: { $sum: { $cond: ['$tokensAvailable', 1, 0] } },
          estimatedCostUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } }
        }
      },
      { $sort: { totalRequests: -1 } }
    ]);

    return res.status(200).json({
      success: true,
      range,
      features: features.map((f) => ({
        feature: f._id,
        totalRequests: f.totalRequests,
        successfulRequests: f.successfulRequests,
        failedRequests: f.failedRequests,
        avgResponseTimeMs: Math.round(f.avgResponseTimeMs || 0),
        tokensAvailable: f.logsWithTokens > 0,
        totalTokens: f.logsWithTokens > 0 ? f.totalTokens : null,
        estimatedCostUsd: Number((f.estimatedCostUsd || 0).toFixed(6))
      }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI usage aggregated by user (anonymized for ANALYST role)
 * @route   GET /api/admin/ai-usage/by-user
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getAIUsageByUser = async (req, res, next) => {
  try {
    const { start, end, range } = parseDateRange(req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;
    const isAnalyst = req.admin.role === 'ANALYST';

    const pipeline = [
      { $match: { createdAt: { $gte: start, $lte: end }, user: { $ne: null } } },
      {
        $group: {
          _id: '$user',
          totalRequests: { $sum: 1 },
          successfulRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
          },
          failedRequests: {
            $sum: { $cond: [{ $ne: ['$status', 'success'] }, 1, 0] }
          },
          totalTokens: {
            $sum: { $cond: ['$tokensAvailable', { $ifNull: ['$totalTokens', 0] }, 0] }
          },
          logsWithTokens: { $sum: { $cond: ['$tokensAvailable', 1, 0] } },
          estimatedCostUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
          lastRequestAt: { $max: '$createdAt' }
        }
      },
      { $sort: { totalRequests: -1 } },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limit },
            {
              $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'userDoc'
              }
            },
            { $unwind: { path: '$userDoc', preserveNullAndEmptyArrays: true } }
          ],
          totalCount: [{ $count: 'count' }]
        }
      }
    ];

    const [result] = await AIUsageLog.aggregate(pipeline);
    const total = result?.totalCount?.[0]?.count || 0;

    const users = (result?.items || []).map((item, index) => ({
      userId: isAnalyst ? `User-${String(item._id).slice(-6)}` : item._id,
      fullName: isAnalyst
        ? `Anonymized User #${skip + index + 1}`
        : item.userDoc?.fullName || 'Deleted User',
      email: isAnalyst ? null : item.userDoc?.email || '',
      totalRequests: item.totalRequests,
      successfulRequests: item.successfulRequests,
      failedRequests: item.failedRequests,
      tokensAvailable: item.logsWithTokens > 0,
      totalTokens: item.logsWithTokens > 0 ? item.totalTokens : null,
      estimatedCostUsd: Number((item.estimatedCostUsd || 0).toFixed(6)),
      lastRequestAt: item.lastRequestAt
    }));

    return res.status(200).json({
      success: true,
      range,
      anonymized: isAnalyst,
      users,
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
