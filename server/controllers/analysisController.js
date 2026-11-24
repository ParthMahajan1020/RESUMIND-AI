import Resume from '../models/Resume.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import resumeAnalysisService from '../services/ai/resumeAnalysisService.js';
import extractionService from '../services/extractionService.js';

/**
 * @desc    Analyze a resume using AI
 * @route   POST /api/resumes/:id/analyze or POST /api/resume/:id/analyze
 * @access  Private
 */
export const analyzeResume = async (req, res, next) => {
  try {
    const resumeId = req.params.id || req.params.resumeId;

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or unauthorized to analyze',
      });
    }

    let textToAnalyze = resume.extractedText;

    // If extractedText is empty, attempt extraction now
    if (!textToAnalyze || textToAnalyze.trim().length < 20) {
      if (resume.filePath) {
        const extraction = await extractionService.extractText(
          resume.filePath,
          resume.fileType,
          resume.originalName
        );
        if (extraction.text && extraction.text.trim().length >= 20) {
          textToAnalyze = extraction.text;
          resume.extractedText = extraction.text;
          resume.wordCount = extraction.wordCount;
          resume.pageCount = extraction.pageCount;
          resume.processingStatus = 'PROCESSED';
          await resume.save();
        }
      }
    }

    if (!textToAnalyze || textToAnalyze.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message:
          'This resume has insufficient or no extractable text. Scanned or image-only documents cannot be analyzed.',
      });
    }

    // Call AI analysis service
    const analysisData = await resumeAnalysisService.analyzeResume(textToAnalyze);

    // Save analysis record
    const analysis = await ResumeAnalysis.create({
      user: req.user._id,
      resume: resume._id,
      overallScore: analysisData.overallScore,
      atsScore: analysisData.atsScore,
      contentScore: analysisData.contentScore,
      structureScore: analysisData.structureScore,
      summary: analysisData.summary,
      skills: analysisData.skills,
      sectionAnalysis: analysisData.sectionAnalysis,
      strengths: analysisData.strengths,
      weaknesses: analysisData.weaknesses,
      suggestions: analysisData.suggestions,
      modelUsed: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    });

    // Mark resume as analyzed
    resume.status = 'analyzed';
    await resume.save();

    res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully',
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get latest analysis for a specific resume
 * @route   GET /api/resumes/:id/analysis or GET /api/resume/:id/analysis
 * @access  Private
 */
export const getResumeAnalysis = async (req, res, next) => {
  try {
    const resumeId = req.params.id || req.params.resumeId;

    const analysis = await ResumeAnalysis.findOne({
      resume: resumeId,
      user: req.user._id,
    }).sort({ createdAt: -1 });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'No analysis found for this resume. Click "Analyze" to generate one.',
      });
    }

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all analyses for the authenticated user
 * @route   GET /api/analyses
 * @access  Private
 */
export const getUserAnalyses = async (req, res, next) => {
  try {
    const analyses = await ResumeAnalysis.find({ user: req.user._id })
      .populate('resume', 'originalName fileName fileSize fileType createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: analyses.length,
      analyses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get analysis by analysis ID
 * @route   GET /api/analyses/:id
 * @access  Private
 */
export const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('resume', 'originalName fileName fileSize fileType createdAt');

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis record not found',
      });
    }

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an analysis record
 * @route   DELETE /api/analyses/:id
 * @access  Private
 */
export const deleteAnalysis = async (req, res, next) => {
  try {
    const analysis = await ResumeAnalysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found',
      });
    }

    await analysis.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Analysis deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
