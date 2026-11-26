import Resume from '../models/Resume.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import SkillAssessment from '../models/SkillAssessment.js';
import Interview from '../models/Interview.js';
import CareerRoadmap from '../models/CareerRoadmap.js';
import JobMatch from '../models/JobMatch.js';
import JobApplication from '../models/JobApplication.js';

/**
 * @desc    Get aggregated career overview & readiness score
 * @route   GET /api/career-progress/overview
 * @access  Private
 */
export const getCareerOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      resumesCount,
      latestAnalysis,
      completedAssessments,
      completedInterviews,
      roadmaps,
      jobMatches,
      applications,
    ] = await Promise.all([
      Resume.countDocuments({ user: userId }),
      ResumeAnalysis.findOne({ user: userId }).sort({ createdAt: -1 }),
      SkillAssessment.find({ user: userId, status: 'COMPLETED' }),
      Interview.find({ user: userId, status: 'COMPLETED' }),
      CareerRoadmap.find({ user: userId }),
      JobMatch.find({ user: userId }),
      JobApplication.find({ user: userId }),
    ]);

    // Application metrics
    const totalApplications = applications.length;
    const interviewsScheduled = applications.filter((a) => a.status === 'INTERVIEW').length;
    const offersReceived = applications.filter((a) => a.status === 'OFFER').length;
    const activeApplications = applications.filter((a) => !['OFFER', 'REJECTED', 'WITHDRAWN'].includes(a.status)).length;

    // Calculate verified skills count
    const verifiedSkillNames = new Set(
      completedAssessments.filter((a) => (a.score || 0) >= 60).map((a) => a.skill.toLowerCase())
    );

    // Calculate metrics
    const resumeQualityScore = latestAnalysis ? latestAnalysis.overallScore : null;
    const atsScore = latestAnalysis ? latestAnalysis.atsScore : null;

    const avgAssessmentScore =
      completedAssessments.length > 0
        ? Math.round(
            completedAssessments.reduce((sum, a) => sum + (a.score || 0), 0) /
              completedAssessments.length
          )
        : null;

    const avgInterviewScore =
      completedInterviews.length > 0
        ? Math.round(
            completedInterviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) /
              completedInterviews.length
          )
        : null;

    const bestInterviewScore =
      completedInterviews.length > 0
        ? Math.max(...completedInterviews.map((i) => i.overallScore || 0))
        : null;

    const avgRoadmapProgress =
      roadmaps.length > 0
        ? Math.round(
            roadmaps.reduce((sum, r) => sum + (r.overallProgress || 0), 0) / roadmaps.length
          )
        : null;

    const completedMilestonesCount = roadmaps.reduce((total, r) => {
      let count = 0;
      r.phases?.forEach((p) => {
        count += p.milestones?.filter((m) => m.completed).length || 0;
      });
      return total + count;
    }, 0);

    const avgJobMatchScore =
      jobMatches.length > 0
        ? Math.round(
            jobMatches.reduce((sum, jm) => sum + (jm.matchScore || 0), 0) / jobMatches.length
          )
        : null;

    // Proportional weighted readiness score calculation
    // Base target weights: Resume 20%, Verified Skills 30%, Interview 25%, Roadmap 15%, JobMatch 10%
    const scorePillars = [];
    if (resumeQualityScore !== null) {
      scorePillars.push({ weight: 20, score: resumeQualityScore, label: 'Resume Quality' });
    }
    if (avgAssessmentScore !== null) {
      scorePillars.push({ weight: 30, score: avgAssessmentScore, label: 'Skill Verification' });
    }
    if (avgInterviewScore !== null) {
      scorePillars.push({ weight: 25, score: avgInterviewScore, label: 'Interview Readiness' });
    }
    if (avgRoadmapProgress !== null) {
      scorePillars.push({ weight: 15, score: avgRoadmapProgress, label: 'Curriculum Progress' });
    }
    if (avgJobMatchScore !== null) {
      scorePillars.push({ weight: 10, score: avgJobMatchScore, label: 'Job Role Parity' });
    }

    let careerReadinessScore = 0;
    if (scorePillars.length > 0) {
      const totalAvailableWeight = scorePillars.reduce((acc, p) => acc + p.weight, 0);
      const weightedSum = scorePillars.reduce(
        (acc, p) => acc + p.score * (p.weight / totalAvailableWeight),
        0
      );
      careerReadinessScore = Math.min(100, Math.max(0, Math.round(weightedSum)));
    }

    res.status(200).json({
      success: true,
      overview: {
        careerReadinessScore,
        scorePillars,
        resumesUploaded: resumesCount,
        resumeQualityScore,
        atsScore,
        verifiedSkillsCount: verifiedSkillNames.size,
        totalAssessmentsCompleted: completedAssessments.length,
        averageSkillAssessmentScore: avgAssessmentScore,
        totalInterviewsCompleted: completedInterviews.length,
        averageInterviewScore: avgInterviewScore,
        bestInterviewScore,
        activeRoadmapsCount: roadmaps.filter((r) => r.status === 'ACTIVE').length,
        averageRoadmapProgress: avgRoadmapProgress,
        completedMilestonesCount,
        totalJobMatches: jobMatches.length,
        averageJobMatchScore: avgJobMatchScore,
        totalApplications,
        activeApplications,
        interviewsScheduled,
        offersReceived,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get skill assessment progress over time & breakdown
 * @route   GET /api/career-progress/skills
 * @access  Private
 */
export const getSkillProgress = async (req, res, next) => {
  try {
    const assessments = await SkillAssessment.find({
      user: req.user._id,
      status: 'COMPLETED',
    }).sort({ completedAt: 1, createdAt: 1 });

    const timelineData = assessments.map((a) => ({
      date: new Date(a.completedAt || a.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      skill: a.skill,
      score: a.score,
      difficulty: a.difficulty,
      proficiencyLevel: a.proficiencyLevel,
    }));

    res.status(200).json({
      success: true,
      count: timelineData.length,
      skillTrends: timelineData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get interview performance scores over time
 * @route   GET /api/career-progress/interviews
 * @access  Private
 */
export const getInterviewProgress = async (req, res, next) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
      status: 'COMPLETED',
    }).sort({ completedAt: 1, createdAt: 1 });

    const trends = interviews.map((i) => ({
      date: new Date(i.completedAt || i.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      role: i.targetRole,
      overallScore: i.overallScore || i.evaluation?.overallScore || 0,
      technicalScore: i.evaluation?.technicalScore || 0,
      communicationScore: i.evaluation?.communicationScore || 0,
      problemSolvingScore: i.evaluation?.problemSolvingScore || 0,
    }));

    res.status(200).json({
      success: true,
      count: trends.length,
      interviewTrends: trends,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get chronological unified activity timeline
 * @route   GET /api/career-progress/timeline
 * @access  Private
 */
export const getCareerTimeline = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [resumes, analyses, matches, assessments, interviews, roadmaps, jobApps] = await Promise.all([
      Resume.find({ user: userId }).select('originalName createdAt'),
      ResumeAnalysis.find({ user: userId }).select('overallScore atsScore createdAt'),
      JobMatch.find({ user: userId }).select('jobTitle companyName matchScore createdAt'),
      SkillAssessment.find({ user: userId, status: 'COMPLETED' }).select(
        'skill score proficiencyLevel completedAt createdAt'
      ),
      Interview.find({ user: userId, status: 'COMPLETED' }).select(
        'targetRole overallScore completedAt createdAt'
      ),
      CareerRoadmap.find({ user: userId }).select('targetRole overallProgress createdAt'),
      JobApplication.find({ user: userId }).select('company jobTitle status createdAt'),
    ]);

    const events = [];

    resumes.forEach((r) => {
      events.push({
        type: 'RESUME_UPLOADED',
        title: 'Resume Uploaded',
        description: `Uploaded document: ${r.originalName}`,
        timestamp: r.createdAt,
        badge: 'Upload',
      });
    });

    analyses.forEach((a) => {
      events.push({
        type: 'RESUME_ANALYZED',
        title: 'AI Resume Audit Completed',
        description: `Overall score: ${a.overallScore}% • ATS compatibility: ${a.atsScore}%`,
        timestamp: a.createdAt,
        badge: 'Audit',
      });
    });

    matches.forEach((jm) => {
      events.push({
        type: 'JOB_MATCH',
        title: 'Job Match Comparison',
        description: `Matched fit for ${jm.jobTitle} (${jm.companyName || 'Target Role'}): ${jm.matchScore}%`,
        timestamp: jm.createdAt,
        badge: 'Job Match',
      });
    });

    assessments.forEach((asm) => {
      events.push({
        type: 'SKILL_VERIFIED',
        title: `Skill Assessment: ${asm.skill}`,
        description: `Scored ${asm.score}% • Verified at ${asm.proficiencyLevel} level`,
        timestamp: asm.completedAt || asm.createdAt,
        badge: 'Assessment',
      });
    });

    interviews.forEach((i) => {
      events.push({
        type: 'INTERVIEW_COMPLETED',
        title: `Mock Interview: ${i.targetRole}`,
        description: `Concluded Bar Raiser simulation with ${i.overallScore}% rating`,
        timestamp: i.completedAt || i.createdAt,
        badge: 'Interview',
      });
    });

    roadmaps.forEach((rm) => {
      events.push({
        type: 'ROADMAP_CREATED',
        title: `Curriculum Generated: ${rm.targetRole}`,
        description: `Progression track synthesized (${rm.overallProgress}% currently completed)`,
        timestamp: rm.createdAt,
        badge: 'Roadmap',
      });
    });

    if (Array.isArray(jobApps)) {
      jobApps.forEach((app) => {
        events.push({
          type: 'APPLICATION_STATUS',
          title: `Job Application: ${app.company}`,
          description: `Applied for ${app.jobTitle} • Current stage: ${app.status}`,
          timestamp: app.createdAt,
          badge: 'Application',
        });
      });
    }

    // Sort descending by timestamp
    events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      success: true,
      count: events.length,
      events: events.slice(0, 30), // top 30 events
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get actionable career preparation recommendations
 * @route   GET /api/career-progress/recommendations
 * @access  Private
 */
export const getActionableRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [latestAnalysis, assessments, interviews, activeRoadmap, latestMatch] =
      await Promise.all([
        ResumeAnalysis.findOne({ user: userId }).sort({ createdAt: -1 }),
        SkillAssessment.find({ user: userId, status: 'COMPLETED' }).sort({ completedAt: -1 }),
        Interview.findOne({ user: userId, status: 'COMPLETED' }).sort({ completedAt: -1 }),
        CareerRoadmap.findOne({ user: userId, status: 'ACTIVE' }),
        JobMatch.findOne({ user: userId }).sort({ createdAt: -1 }),
      ]);

    const recommendations = [];

    // 1. Resume recommendations
    if (!latestAnalysis) {
      recommendations.push({
        category: 'Resume Quality',
        priority: 'High',
        action: 'Run your first AI Resume Audit to discover ATS parseability and quantifiable metrics.',
        link: '/resume-analysis',
      });
    } else if (latestAnalysis.overallScore < 75) {
      recommendations.push({
        category: 'Resume Quality',
        priority: 'High',
        action: `Resume score is ${latestAnalysis.overallScore}%. Review actionable suggestions and apply Google XYZ rewrites to improve metrics.`,
        link: '/resume-analysis',
      });
    }

    // 2. Skill Assessment recommendations
    const verifiedSkills = assessments.filter((a) => (a.score || 0) >= 60);
    if (verifiedSkills.length === 0) {
      recommendations.push({
        category: 'Skill Verification',
        priority: 'High',
        action: 'You have not verified any claimed skills yet. Take an assessment in the Skill Lab to establish proven proficiency.',
        link: '/skill-lab',
      });
    } else {
      const lowerScores = assessments.filter((a) => (a.score || 0) < 60);
      if (lowerScores.length > 0) {
        recommendations.push({
          category: 'Skill Improvement',
          priority: 'Medium',
          action: `Review study topics for ${lowerScores[0].skill} (scored ${lowerScores[0].score}%) and re-test when ready.`,
          link: '/skill-lab',
        });
      }
    }

    // 3. Interview recommendations
    if (!interviews) {
      recommendations.push({
        category: 'Interview Preparation',
        priority: 'High',
        action: 'Complete a realistic Bar Raiser mock interview to evaluate your communication and problem-solving under pressure.',
        link: '/interview',
      });
    } else if (interviews.overallScore < 75) {
      recommendations.push({
        category: 'Interview Preparation',
        priority: 'Medium',
        action: `Review Bar Raiser critique from your ${interviews.targetRole} mock interview (${interviews.overallScore}%) and practice model answers.`,
        link: '/interview',
      });
    }

    // 4. Roadmap recommendations
    if (!activeRoadmap) {
      recommendations.push({
        category: 'Career Progression',
        priority: 'Medium',
        action: 'Generate a personalized Career Roadmap to receive a structured week-by-week learning curriculum.',
        link: '/career-roadmap',
      });
    } else if (activeRoadmap.overallProgress < 100) {
      recommendations.push({
        category: 'Career Progression',
        priority: 'Medium',
        action: `Advance your ${activeRoadmap.targetRole} roadmap (currently ${activeRoadmap.overallProgress}% complete) by checking off pending topics or projects.`,
        link: '/career-roadmap',
      });
    }

    // 5. Job Match recommendations
    if (latestMatch && latestMatch.missingSkills?.length > 0) {
      recommendations.push({
        category: 'Job Alignment',
        priority: 'Medium',
        action: `Target job opening for ${latestMatch.jobTitle} is missing required skill: ${latestMatch.missingSkills[0]}. Build a project or verify competency in this area.`,
        link: '/job-matcher',
      });
    }

    // 6. Recruiter Intelligence recommendation
    recommendations.push({
      category: 'Recruiter Screening',
      priority: 'Low',
      action: 'Run an AI Recruiter Simulation on your resume to evaluate your shortlist probability before applying.',
      link: '/recruiter-simulator',
    });

    res.status(200).json({
      success: true,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};
