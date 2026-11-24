import Resume from '../models/Resume.js';
import JobMatch from '../models/JobMatch.js';
import jobMatchService from '../services/ai/jobMatchService.js';
import extractionService from '../services/extractionService.js';

/**
 * @desc    Compare resume against a target job description
 * @route   POST /api/job-matches or POST /api/job-match
 * @access  Private
 */
export const createJobMatch = async (req, res, next) => {
  try {
    const { resumeId, jobTitle, companyName, jobDescription } = req.body;

    if (!resumeId) {
      return res.status(400).json({
        success: false,
        message: 'Please select a resume to match against the job posting.',
      });
    }

    if (!jobDescription || jobDescription.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: 'Please paste a complete job description (at least 30 characters).',
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Selected resume not found or unauthorized.',
      });
    }

    let resumeText = resume.extractedText;

    if (!resumeText || resumeText.trim().length < 20) {
      if (resume.filePath) {
        const extraction = await extractionService.extractText(
          resume.filePath,
          resume.fileType,
          resume.originalName
        );
        if (extraction.text && extraction.text.trim().length >= 20) {
          resumeText = extraction.text;
          resume.extractedText = extraction.text;
          resume.wordCount = extraction.wordCount;
          await resume.save();
        }
      }
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'The selected resume does not contain sufficient extractable text.',
      });
    }

    // Call AI Job Match service
    const matchData = await jobMatchService.evaluateFit(
      resumeText,
      jobTitle || 'Target Role',
      companyName || 'Target Organization',
      jobDescription
    );

    const jobMatch = await JobMatch.create({
      user: req.user._id,
      resume: resume._id,
      jobTitle: (jobTitle || 'Target Position').trim(),
      companyName: (companyName || '').trim(),
      jobDescription,
      matchScore: matchData.matchScore,
      summary: matchData.summary,
      matchingSkills: matchData.matchingSkills,
      missingSkills: matchData.missingSkills,
      partialMatches: matchData.partialMatches,
      experienceMatch: matchData.experienceMatch,
      educationMatch: matchData.educationMatch,
      recommendations: matchData.recommendations,
      modelUsed: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    });

    res.status(201).json({
      success: true,
      message: 'Job match calculated successfully',
      jobMatch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's job match history
 * @route   GET /api/job-matches or GET /api/job-match
 * @access  Private
 */
export const getJobMatches = async (req, res, next) => {
  try {
    const jobMatches = await JobMatch.find({ user: req.user._id })
      .populate('resume', 'originalName fileName fileSize createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobMatches.length,
      jobMatches,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job match record by ID
 * @route   GET /api/job-matches/:id or GET /api/job-match/:id
 * @access  Private
 */
export const getJobMatchById = async (req, res, next) => {
  try {
    const jobMatch = await JobMatch.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('resume', 'originalName fileName fileSize createdAt');

    if (!jobMatch) {
      return res.status(404).json({
        success: false,
        message: 'Job match record not found',
      });
    }

    res.status(200).json({
      success: true,
      jobMatch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a job match record
 * @route   DELETE /api/job-matches/:id or DELETE /api/job-match/:id
 * @access  Private
 */
export const deleteJobMatch = async (req, res, next) => {
  try {
    const jobMatch = await JobMatch.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!jobMatch) {
      return res.status(404).json({
        success: false,
        message: 'Job match record not found',
      });
    }

    await jobMatch.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Job match deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
