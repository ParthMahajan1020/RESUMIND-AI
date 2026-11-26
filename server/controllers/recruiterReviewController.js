import RecruiterReview from '../models/RecruiterReview.js';
import Resume from '../models/Resume.js';
import SkillAssessment from '../models/SkillAssessment.js';
import JobMatch from '../models/JobMatch.js';
import { runRecruiterSimulation } from '../services/ai/recruiterSimulatorService.js';

/**
 * @desc    Simulate recruiter screening and evaluate candidate profile
 * @route   POST /api/recruiter-reviews/analyze
 * @access  Private
 */
export const analyzeWithRecruiterSimulation = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      resumeId,
      targetRole,
      experienceLevel = 'Entry-Level',
      company = '',
      jobDescription = '',
      jobMatchId = null,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a target job role for recruiter screening.',
      });
    }

    // Resolve resume: either specific resumeId or candidate's latest active resume
    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
      if (!resume) {
        return res.status(404).json({
          success: false,
          message: 'Selected resume not found or does not belong to you.',
        });
      }
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
      if (!resume) {
        return res.status(400).json({
          success: false,
          message: 'Please upload a resume first before running recruiter simulation.',
        });
      }
    }

    // Optional: inherit job description from JobMatch if provided
    let effectiveJobDescription = jobDescription;
    let effectiveCompany = company;
    if (jobMatchId) {
      const matchDoc = await JobMatch.findOne({ _id: jobMatchId, user: userId });
      if (matchDoc) {
        if (!effectiveJobDescription && matchDoc.jobDescription) {
          effectiveJobDescription = matchDoc.jobDescription;
        }
        if (!effectiveCompany && matchDoc.company) {
          effectiveCompany = matchDoc.company;
        }
      }
    }

    // Pull candidate verified skills from SkillAssessment
    const verifiedAssessments = await SkillAssessment.find({
      user: userId,
      status: 'COMPLETED',
      score: { $gte: 60 },
    });
    const verifiedSkills = verifiedAssessments.map((a) => a.skillName || a.skill);

    // Run AI Recruiter evaluation
    const evaluation = await runRecruiterSimulation({
      targetRole: targetRole.trim(),
      experienceLevel,
      company: effectiveCompany.trim(),
      jobDescription: effectiveJobDescription,
      resumeText: resume.extractedText || '',
      verifiedSkills,
    });

    // Save to database
    const review = await RecruiterReview.create({
      user: userId,
      resume: resume._id,
      jobMatch: jobMatchId || null,
      targetRole: targetRole.trim(),
      company: effectiveCompany.trim(),
      experienceLevel,
      jobDescription: effectiveJobDescription,
      recruiterScore: evaluation.recruiterScore,
      simulatedDecision: evaluation.simulatedDecision,
      decisionReasoning: evaluation.decisionReasoning,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      redFlags: evaluation.redFlags,
      missingQualifications: evaluation.missingQualifications,
      weakProjectDescriptions: evaluation.weakProjectDescriptions,
      missingMeasurableAchievements: evaluation.missingMeasurableAchievements,
      rejectionReasons: evaluation.rejectionReasons,
      recommendations: evaluation.recommendations,
      detailedEvaluation: evaluation.detailedEvaluation,
    });

    res.status(201).json({
      success: true,
      message: 'Recruiter simulation analysis completed successfully.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's recruiter review history
 * @route   GET /api/recruiter-reviews
 * @access  Private
 */
export const getRecruiterReviews = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const reviews = await RecruiterReview.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('resume', 'fileName originalName');

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single recruiter review details
 * @route   GET /api/recruiter-reviews/:id
 * @access  Private
 */
export const getRecruiterReviewById = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const review = await RecruiterReview.findOne({
      _id: req.params.id,
      user: userId,
    }).populate('resume', 'fileName originalName');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter review not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete recruiter review
 * @route   DELETE /api/recruiter-reviews/:id
 * @access  Private
 */
export const deleteRecruiterReview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const review = await RecruiterReview.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter review not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Recruiter review deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
