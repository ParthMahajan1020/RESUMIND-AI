import User from '../../models/User.js';
import Resume from '../../models/Resume.js';
import ResumeAnalysis from '../../models/ResumeAnalysis.js';
import JobMatch from '../../models/JobMatch.js';
import SkillAssessment from '../../models/SkillAssessment.js';
import Interview from '../../models/Interview.js';
import JobApplication from '../../models/JobApplication.js';
import CareerRoadmap from '../../models/CareerRoadmap.js';
import RecruiterReview from '../../models/RecruiterReview.js';
import ResumeVersion from '../../models/ResumeVersion.js';
import ApplicationDocument from '../../models/ApplicationDocument.js';
import CompanyResearch from '../../models/CompanyResearch.js';
import UserActivity from '../../models/UserActivity.js';
import AIUsageLog from '../../models/AIUsageLog.js';
import {
  parseDateRange,
  computePeriodComparison,
  buildDateBuckets
} from '../../utils/adminDateRange.js';

/**
 * @desc    Admin Overview KPIs from real MongoDB collections
 * @route   GET /api/admin/dashboard/overview
 * @access  Protected Admin
 */
export const getDashboardOverview = async (req, res, next) => {
  try {
    const { start, end, prevStart, prevEnd, range } = parseDateRange(req.query);

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      usersInPeriod,
      usersInPrevPeriod,
      verifiedUsers,
      unverifiedUsers,
      suspendedUsers,
      activeTodayIds,
      activeWeekIds,
      activeMonthIds,
      totalResumes,
      resumesInPeriod,
      resumesInPrevPeriod,
      totalAnalyses,
      analysesInPeriod,
      analysesInPrevPeriod,
      totalJobMatches,
      totalSkillAssessments,
      totalInterviews,
      totalJobApplications
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      User.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
      User.countDocuments({ emailVerified: true }),
      User.countDocuments({ emailVerified: false }),
      User.countDocuments({ accountStatus: 'suspended' }),
      UserActivity.distinct('user', { createdAt: { $gte: startOfToday } }),
      UserActivity.distinct('user', { createdAt: { $gte: sevenDaysAgo } }),
      UserActivity.distinct('user', { createdAt: { $gte: thirtyDaysAgo } }),
      Resume.countDocuments(),
      Resume.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      Resume.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
      ResumeAnalysis.countDocuments(),
      ResumeAnalysis.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      ResumeAnalysis.countDocuments({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
      JobMatch.countDocuments(),
      SkillAssessment.countDocuments(),
      Interview.countDocuments(),
      JobApplication.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      range,
      kpis: {
        totalUsers: {
          value: totalUsers,
          comparison: computePeriodComparison(usersInPeriod, usersInPrevPeriod)
        },
        activeUsersToday: { value: activeTodayIds.length },
        activeUsersWeek: { value: activeWeekIds.length },
        activeUsersMonth: { value: activeMonthIds.length },
        verifiedUsers: { value: verifiedUsers },
        unverifiedUsers: { value: unverifiedUsers },
        suspendedAccounts: { value: suspendedUsers },
        totalResumes: {
          value: totalResumes,
          comparison: computePeriodComparison(resumesInPeriod, resumesInPrevPeriod)
        },
        totalResumeAnalyses: {
          value: totalAnalyses,
          comparison: computePeriodComparison(analysesInPeriod, analysesInPrevPeriod)
        },
        totalJobMatches: { value: totalJobMatches },
        totalSkillAssessments: { value: totalSkillAssessments },
        totalAIInterviews: { value: totalInterviews },
        totalJobApplications: { value: totalJobApplications }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin Overview time-series trends
 * @route   GET /api/admin/dashboard/trends
 * @access  Protected Admin
 */
export const getDashboardTrends = async (req, res, next) => {
  try {
    const { start, end, useMonthlyBuckets, dateFormat, range } = parseDateRange(req.query);
    const buckets = buildDateBuckets(start, end, useMonthlyBuckets);

    const [
      regAgg,
      dauAgg,
      resumeAgg,
      aiAgg,
      verificationAgg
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
            users: { $addToSet: '$user' },
            events: { $sum: 1 }
          }
        },
        {
          $project: {
            _id: 1,
            activeUsers: { $size: '$users' },
            events: 1
          }
        }
      ]),
      Resume.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            count: { $sum: 1 }
          }
        }
      ]),
      AIUsageLog.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            total: { $sum: 1 },
            success: {
              $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
            },
            failed: {
              $sum: { $cond: [{ $ne: ['$status', 'success'] }, 1, 0] }
            }
          }
        }
      ]),
      User.aggregate([
        {
          $group: {
            _id: {
              verified: '$emailVerified',
              status: '$accountStatus'
            },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const regMap = new Map(regAgg.map((r) => [r._id, r.count]));
    const dauMap = new Map(dauAgg.map((d) => [d._id, d]));
    const resumeMap = new Map(resumeAgg.map((r) => [r._id, r.count]));
    const aiMap = new Map(aiAgg.map((a) => [a._id, a]));

    const series = buckets.map((date) => ({
      date,
      registrations: regMap.get(date) || 0,
      activeUsers: dauMap.get(date)?.activeUsers || 0,
      engagementEvents: dauMap.get(date)?.events || 0,
      resumeUploads: resumeMap.get(date) || 0,
      aiRequests: aiMap.get(date)?.total || 0,
      aiSuccess: aiMap.get(date)?.success || 0,
      aiFailed: aiMap.get(date)?.failed || 0
    }));

    let verified = 0;
    let unverified = 0;
    let suspended = 0;
    for (const item of verificationAgg) {
      if (item._id.status === 'suspended') {
        suspended += item.count;
      } else if (item._id.verified) {
        verified += item.count;
      } else {
        unverified += item.count;
      }
    }

    return res.status(200).json({
      success: true,
      range,
      granularity: useMonthlyBuckets ? 'month' : 'day',
      series,
      verificationDistribution: [
        { name: 'Verified', value: verified },
        { name: 'Unverified', value: unverified },
        { name: 'Suspended', value: suspended }
      ]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Feature usage distribution across real collections & AI logs
 * @route   GET /api/admin/dashboard/feature-usage
 * @access  Protected Admin
 */
export const getFeatureUsage = async (req, res, next) => {
  try {
    const { start, end, range } = parseDateRange(req.query);
    const dateFilter = { createdAt: { $gte: start, $lte: end } };

    const [
      analyses,
      jobMatches,
      skillAssessments,
      interviews,
      roadmaps,
      recruiterReviews,
      resumeVersions,
      appDocs,
      companyResearch,
      applications,
      aiByFeature
    ] = await Promise.all([
      ResumeAnalysis.countDocuments(dateFilter),
      JobMatch.countDocuments(dateFilter),
      SkillAssessment.countDocuments(dateFilter),
      Interview.countDocuments(dateFilter),
      CareerRoadmap.countDocuments(dateFilter),
      RecruiterReview.countDocuments(dateFilter),
      ResumeVersion.countDocuments(dateFilter),
      ApplicationDocument.countDocuments(dateFilter),
      CompanyResearch.countDocuments(dateFilter),
      JobApplication.countDocuments(dateFilter),
      AIUsageLog.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$feature',
            requests: { $sum: 1 },
            success: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } }
          }
        },
        { $sort: { requests: -1 } }
      ])
    ]);

    const featureDistribution = [
      { feature: 'Resume Analysis', count: analyses },
      { feature: 'Job Matcher', count: jobMatches },
      { feature: 'Skill Lab', count: skillAssessments },
      { feature: 'AI Interview', count: interviews },
      { feature: 'Career Roadmap', count: roadmaps },
      { feature: 'Recruiter Sim', count: recruiterReviews },
      { feature: 'Resume Studio', count: resumeVersions },
      { feature: 'App Assistant', count: appDocs },
      { feature: 'Company Intel', count: companyResearch },
      { feature: 'Job Tracker', count: applications }
    ].sort((a, b) => b.count - a.count);

    return res.status(200).json({
      success: true,
      range,
      featureDistribution,
      aiFeatureUsage: aiByFeature.map((item) => ({
        feature: item._id,
        requests: item.requests,
        success: item.success
      }))
    });
  } catch (error) {
    next(error);
  }
};
