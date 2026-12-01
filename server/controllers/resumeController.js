import fs from 'fs';
import Resume from '../models/Resume.js';
import extractionService from '../services/extractionService.js';
import { logUserActivity } from '../services/activityService.js';
import { logSystemEvent } from '../services/systemEventService.js';
import {
  storeUploadedFile,
  sendStoredFile,
  deleteStoredFile
} from '../services/storageService.js';

/**
 * @desc    Upload a new resume file and extract its text content
 * @route   POST /api/resume/upload or POST /api/resumes/upload
 * @access  Private
 */
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid resume file (PDF, DOC, DOCX up to 10MB)',
      });
    }

    if (req.file.size === 0) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'The uploaded file is empty. Please provide a valid resume file.',
      });
    }

    // Perform text extraction
    const extractionResult = await extractionService.extractText(
      req.file.path,
      req.file.mimetype,
      req.file.originalname
    );

    const isExtractionFailed = !!extractionResult.error;

    const stored = await storeUploadedFile({
      localPath: req.file.path,
      fileName: req.file.filename,
      userId: req.user._id,
      mimetype: req.file.mimetype
    });

    const resume = await Resume.create({
      user: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      filePath: stored.filePath,
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      extractedText: extractionResult.text || '',
      wordCount: extractionResult.wordCount || 0,
      pageCount: extractionResult.pageCount || 1,
      processingStatus: isExtractionFailed ? 'FAILED' : 'PROCESSED',
      status: 'uploaded',
      extractionWarning: extractionResult.warning || null,
      extractionError: extractionResult.error || null,
    });

    await logUserActivity({
      userId: req.user._id,
      eventType: 'RESUME_UPLOADED',
      category: 'resume',
      resourceType: 'Resume',
      resourceId: resume._id,
      outcome: isExtractionFailed ? 'failure' : 'success',
      metadata: {
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        wordCount: resume.wordCount,
        processingStatus: resume.processingStatus
      }
    });

    if (isExtractionFailed) {
      await logSystemEvent({
        service: 'upload',
        severity: 'warning',
        eventType: 'RESUME_EXTRACTION_FAILED',
        message: `Text extraction failed for uploaded file (${resume.fileType}): ${extractionResult.error}`
      });
    }

    res.status(201).json({
      success: true,
      message: isExtractionFailed
        ? 'Resume uploaded, but text extraction failed: ' + extractionResult.error
        : 'Resume uploaded and processed successfully',
      resume: {
        _id: resume._id,
        fileName: resume.fileName,
        originalName: resume.originalName,
        fileSize: resume.fileSize,
        fileType: resume.fileType,
        status: resume.status,
        processingStatus: resume.processingStatus,
        wordCount: resume.wordCount,
        pageCount: resume.pageCount,
        extractionWarning: resume.extractionWarning,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // ignore unlink error
      }
    }
    next(error);
  }
};

/**
 * @desc    Get user's resume upload history
 * @route   GET /api/resume/history or GET /api/resumes
 * @access  Private
 */
export const getResumeHistory = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .select('-filePath -extractedText')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single resume details by ID
 * @route   GET /api/resume/:id or GET /api/resumes/:id
 * @access  Private
 */
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).select('-filePath');

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or unauthorized to view',
      });
    }

    res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download the original uploaded resume file
 * @route   GET /api/resume/:id/download or GET /api/resumes/:id/download
 * @access  Private
 */
export const downloadResumeFile = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or unauthorized',
      });
    }

    return await sendStoredFile({ resume, res });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard statistics for user
 * @route   GET /api/resume/stats or GET /api/resumes/stats
 * @access  Private
 */
export const getResumeStats = async (req, res, next) => {
  try {
    const resumesUploaded = await Resume.countDocuments({ user: req.user._id });

    // Dynamic stats: query analyses count if model exists
    let resumeAnalyses = 0;
    let jobMatches = 0;
    try {
      const ResumeAnalysis = (await import('../models/ResumeAnalysis.js')).default;
      resumeAnalyses = await ResumeAnalysis.countDocuments({ user: req.user._id });
    } catch {
      // Model not loaded yet
    }
    try {
      const JobMatch = (await import('../models/JobMatch.js')).default;
      jobMatches = await JobMatch.countDocuments({ user: req.user._id });
    } catch {
      // Model not loaded yet
    }

    res.status(200).json({
      success: true,
      stats: {
        resumesUploaded,
        resumeAnalyses,
        jobMatches,
        interviewSessions: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resume
 * @route   DELETE /api/resume/:id or DELETE /api/resumes/:id
 * @access  Private
 */
export const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or unauthorized to delete',
      });
    }

    // Delete file from active storage provider
    await deleteStoredFile(resume);

    // Cascading cleanups
    try {
      const ResumeAnalysis = (await import('../models/ResumeAnalysis.js')).default;
      await ResumeAnalysis.deleteMany({ resume: resume._id });
    } catch {
      // Model might not exist yet
    }
    try {
      const JobMatch = (await import('../models/JobMatch.js')).default;
      await JobMatch.deleteMany({ resume: resume._id });
    } catch {
      // Model might not exist yet
    }

    await resume.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
