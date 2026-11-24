import fs from 'fs';
import Resume from '../models/Resume.js';

/**
 * @desc    Upload a new resume file
 * @route   POST /api/resume/upload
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
      // Remove empty file from disk
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'The uploaded file is empty. Please provide a valid resume file.',
      });
    }

    const resume = await Resume.create({
      user: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      filePath: req.file.path,
      status: 'uploaded',
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      resume: {
        _id: resume._id,
        fileName: resume.fileName,
        originalName: resume.originalName,
        fileSize: resume.fileSize,
        fileType: resume.fileType,
        status: resume.status,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    // Clean up uploaded file if database save fails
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
 * @route   GET /api/resume/history
 * @access  Private
 */
export const getResumeHistory = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .select('-filePath')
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
 * @desc    Get dashboard statistics for user
 * @route   GET /api/resume/stats
 * @access  Private
 */
export const getResumeStats = async (req, res, next) => {
  try {
    const resumesUploaded = await Resume.countDocuments({ user: req.user._id });

    // Other module metrics are 0 until future phases are implemented
    res.status(200).json({
      success: true,
      stats: {
        resumesUploaded,
        resumeAnalyses: 0,
        jobMatches: 0,
        interviewSessions: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resume
 * @route   DELETE /api/resume/:id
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

    // Delete file from disk if present
    if (resume.filePath && fs.existsSync(resume.filePath)) {
      try {
        fs.unlinkSync(resume.filePath);
      } catch {
        // ignore unlink error
      }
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
