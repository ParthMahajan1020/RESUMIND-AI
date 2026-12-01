import User from '../../models/User.js';
import ResumeAnalysis from '../../models/ResumeAnalysis.js';
import JobMatch from '../../models/JobMatch.js';
import SkillAssessment from '../../models/SkillAssessment.js';
import Interview from '../../models/Interview.js';
import ResumeVersion from '../../models/ResumeVersion.js';
import JobApplication from '../../models/JobApplication.js';
import CareerRoadmap from '../../models/CareerRoadmap.js';
import RecruiterReview from '../../models/RecruiterReview.js';
import ApplicationDocument from '../../models/ApplicationDocument.js';
import CompanyResearch from '../../models/CompanyResearch.js';
import UserActivity from '../../models/UserActivity.js';
import { parseDateRange, buildDateBuckets } from '../../utils/adminDateRange.js';

/**
 * @desc    Platform User Analytics (registrations, verification, retention)
 * @route   GET /api/admin/analytics/users
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getUserAnalytics = async (req, res, next) => {
  try {
    const { start, end, useMonthlyBuckets, dateFormat, range } = parseDateRange(req.query);
    const buckets = buildDateBuckets(start, end, useMonthlyBuckets);

    const [
      regSeriesAgg,
      activeSeriesAgg,
      totalUsers,
      verifiedUsers,
      unverifiedUsers,
      suspendedUsers,
      usersWithMultipleDays
    ] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            count: { $sum: 1 }
          }
        }
      ]),
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            users: { $addToSet: '$user' }
          }
        },
        { $project: { _id: 1, activeUsers: { $size: '$users' } } }
      ]),
      User.countDocuments(),
      User.countDocuments({ emailVerified: true }),
      User.countDocuments({ emailVerified: false }),
      User.countDocuments({ accountStatus: 'suspended' }),
      // Measurable retention: users active on >= 2 distinct calendar days in the period
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: {
              user: '$user',
              day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            }
          }
        },
        {
          $group: {
            _id: '$_id.user',
            activeDays: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: null,
            totalActiveUsers: { $sum: 1 },
            returningUsers: {
              $sum: { $cond: [{ $gte: ['$activeDays', 2] }, 1, 0] }
            }
          }
        }
      ])
    ]);

    const regMap = new Map(regSeriesAgg.map((r) => [r._id, r.count]));
    const activeMap = new Map(activeSeriesAgg.map((a) => [a._id, a.activeUsers]));

    const trends = buckets.map((date) => ({
      date,
      registrations: regMap.get(date) || 0,
      activeUsers: activeMap.get(date) || 0
    }));

    const retentionStats = usersWithMultipleDays[0] || {
      totalActiveUsers: 0,
      returningUsers: 0
    };
    const returnRatePercent =
      retentionStats.totalActiveUsers > 0
        ? Number(
            ((retentionStats.returningUsers / retentionStats.totalActiveUsers) * 100).toFixed(1)
          )
        : null;

    return res.status(200).json({
      success: true,
      range,
      summary: {
        totalUsers,
        verifiedUsers,
        unverifiedUsers,
        suspendedUsers,
        verificationRatePercent:
          totalUsers > 0 ? Number(((verifiedUsers / totalUsers) * 100).toFixed(1)) : 0,
        returningUsers: retentionStats.returningUsers,
        activeUsersInPeriod: retentionStats.totalActiveUsers,
        returnRatePercent
      },
      trends
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Platform Feature Analytics (usage & completion rates)
 * @route   GET /api/admin/analytics/features
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getFeatureAnalytics = async (req, res, next) => {
  try {
    const { start, end, range } = parseDateRange(req.query);
    const dateFilter = { createdAt: { $gte: start, $lte: end } };

    const [
      analyses,
      jobMatches,
      assessmentsTotal,
      assessmentsCompleted,
      interviewsTotal,
      interviewsCompleted,
      roadmaps,
      resumeVersions,
      applications,
      recruiterReviews,
      appDocs,
      companyResearch
    ] = await Promise.all([
      ResumeAnalysis.countDocuments(dateFilter),
      JobMatch.countDocuments(dateFilter),
      SkillAssessment.countDocuments(dateFilter),
      SkillAssessment.countDocuments({ ...dateFilter, status: 'completed' }),
      Interview.countDocuments(dateFilter),
      Interview.countDocuments({ ...dateFilter, status: 'completed' }),
      CareerRoadmap.countDocuments(dateFilter),
      ResumeVersion.countDocuments(dateFilter),
      JobApplication.countDocuments(dateFilter),
      RecruiterReview.countDocuments(dateFilter),
      ApplicationDocument.countDocuments(dateFilter),
      CompanyResearch.countDocuments(dateFilter)
    ]);

    const features = [
      { name: 'Resume Analysis', count: analyses },
      { name: 'Job Matcher', count: jobMatches },
      { name: 'Skill Assessments', count: assessmentsTotal },
      { name: 'AI Interviews', count: interviewsTotal },
      { name: 'Career Roadmaps', count: roadmaps },
      { name: 'Resume Studio', count: resumeVersions },
      { name: 'Job Tracker', count: applications },
      { name: 'Recruiter Simulator', count: recruiterReviews },
      { name: 'Application Assistant', count: appDocs },
      { name: 'Company Intelligence', count: companyResearch }
    ].sort((a, b) => b.count - a.count);

    return res.status(200).json({
      success: true,
      range,
      features,
      mostUsedFeature: features[0]?.name || null,
      leastUsedFeature: features[features.length - 1]?.name || null,
      completionRates: {
        interviewTotal: interviewsTotal,
        interviewCompleted: interviewsCompleted,
        interviewCompletionRate:
          interviewsTotal > 0
            ? Number(((interviewsCompleted / interviewsTotal) * 100).toFixed(1))
            : null,
        assessmentTotal: assessmentsTotal,
        assessmentCompleted: assessmentsCompleted,
        assessmentCompletionRate:
          assessmentsTotal > 0
            ? Number(((assessmentsCompleted / assessmentsTotal) * 100).toFixed(1))
            : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Platform Engagement Analytics (DAU/WAU/MAU, return frequency, category adoption)
 * @route   GET /api/admin/analytics/engagement
 * @access  SUPER_ADMIN, ADMIN, ANALYST
 */
export const getEngagementAnalytics = async (req, res, next) => {
  try {
    const { start, end, useMonthlyBuckets, dateFormat, range } = parseDateRange(req.query);
    const buckets = buildDateBuckets(start, end, useMonthlyBuckets);

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      dauIds,
      wauIds,
      mauIds,
      totalUsers,
      dailyActivityAgg,
      categoryAdoptionAgg
    ] = await Promise.all([
      UserActivity.distinct('user', { createdAt: { $gte: oneDayAgo } }),
      UserActivity.distinct('user', { createdAt: { $gte: sevenDaysAgo } }),
      UserActivity.distinct('user', { createdAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments(),
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            events: { $sum: 1 },
            users: { $addToSet: '$user' }
          }
        },
        {
          $project: {
            _id: 1,
            events: 1,
            uniqueUsers: { $size: '$users' }
          }
        }
      ]),
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: '$category',
            events: { $sum: 1 },
            users: { $addToSet: '$user' }
          }
        },
        {
          $project: {
            category: '$_id',
            events: 1,
            uniqueUsers: { $size: '$users' }
          }
        },
        { $sort: { events: -1 } }
      ])
    ]);

    const activityMap = new Map(dailyActivityAgg.map((d) => [d._id, d]));
    const timeline = buckets.map((date) => ({
      date,
      events: activityMap.get(date)?.events || 0,
      uniqueUsers: activityMap.get(date)?.uniqueUsers || 0
    }));

    return res.status(200).json({
      success: true,
      range,
      metrics: {
        dau: dauIds.length,
        wau: wauIds.length,
        mau: mauIds.length,
        stickinessPercent:
          mauIds.length > 0 ? Number(((dauIds.length / mauIds.length) * 100).toFixed(1)) : null,
        sessionDurationAvailable: false,
        sessionDurationNote: 'Session duration tracking is not instrumented in stateless JWT mode'
      },
      timeline,
      categoryAdoption: categoryAdoptionAgg.map((c) => ({
        category: c.category,
        events: c.events,
        uniqueUsers: c.uniqueUsers,
        adoptionPercent:
          totalUsers > 0 ? Number(((c.uniqueUsers / totalUsers) * 100).toFixed(1)) : 0
      }))
    });
  } catch (error) {
    next(error);
  }
};
