import CompanyResearch from '../models/CompanyResearch.js';
import Resume from '../models/Resume.js';
import SkillAssessment from '../models/SkillAssessment.js';
import Interview from '../models/Interview.js';
import { generateCompanyIntelligence } from '../services/ai/companyIntelligenceService.js';

/**
 * @desc    Generate company research and interview intelligence report
 * @route   POST /api/company-intelligence/research
 * @access  Private
 */
export const createCompanyResearch = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      companyName,
      officialWebsite = '',
      targetRole = 'Software Engineer',
      jobDescription = '',
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required.',
      });
    }

    const report = await generateCompanyIntelligence({
      companyName: companyName.trim(),
      officialWebsite: officialWebsite.trim(),
      targetRole: targetRole.trim(),
      jobDescription: jobDescription.trim(),
    });

    const doc = await CompanyResearch.create({
      user: userId,
      companyName: report.companyName,
      officialWebsite: report.officialWebsite,
      targetRole: targetRole.trim(),
      jobDescription: jobDescription.trim(),
      research: report.research,
      sources: report.sources,
      interviewQuestions: report.interviewQuestions,
      preparationChecklist: report.preparationChecklist,
    });

    res.status(201).json({
      success: true,
      message: 'Company research generated successfully.',
      companyResearch: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate personalized company-specific interview prep using candidate interview history
 * @route   POST /api/company-intelligence/interview-prep
 * @access  Private
 */
export const createCompanyInterviewPrep = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { companyName, targetRole = 'Software Engineer', jobDescription = '' } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required.',
      });
    }

    // Connect to candidate's previous mock interview weaknesses
    const previousInterviews = await Interview.find({
      user: userId,
      status: 'COMPLETED',
    }).sort({ createdAt: -1 }).limit(3);

    const pastWeaknesses = previousInterviews.flatMap((i) => i.evaluation?.weaknesses || []);

    const report = await generateCompanyIntelligence({
      companyName: companyName.trim(),
      targetRole: targetRole.trim(),
      jobDescription: `${jobDescription}\nCandidate Past Focus Areas: ${pastWeaknesses.join(', ')}`,
    });

    const doc = await CompanyResearch.create({
      user: userId,
      companyName: report.companyName,
      officialWebsite: report.officialWebsite,
      targetRole: targetRole.trim(),
      jobDescription,
      research: report.research,
      sources: report.sources,
      interviewQuestions: report.interviewQuestions,
      preparationChecklist: report.preparationChecklist,
    });

    res.status(201).json({
      success: true,
      message: 'Company interview preparation generated successfully.',
      companyResearch: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's saved company intelligence reports
 * @route   GET /api/company-intelligence
 * @access  Private
 */
export const getCompanyIntelligenceList = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const list = await CompanyResearch.find({ user: userId })
      .sort({ createdAt: -1 })
      .select('companyName targetRole officialWebsite createdAt research.industry research.overview');

    res.status(200).json({
      success: true,
      count: list.length,
      reports: list,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single company intelligence report
 * @route   GET /api/company-intelligence/:id
 * @access  Private
 */
export const getCompanyIntelligenceById = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const report = await CompanyResearch.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Company intelligence report not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      companyResearch: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete company intelligence report
 * @route   DELETE /api/company-intelligence/:id
 * @access  Private
 */
export const deleteCompanyIntelligence = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const report = await CompanyResearch.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Company intelligence report not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company intelligence report deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
