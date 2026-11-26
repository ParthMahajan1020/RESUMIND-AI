import ApplicationDocument from '../models/ApplicationDocument.js';
import Resume from '../models/Resume.js';
import ResumeVersion from '../models/ResumeVersion.js';
import Job from '../models/Job.js';
import {
  generateCoverLetter,
  generateRecruiterOutreach,
  generateApplicationEmail,
  generateApplicationAnswer,
} from '../services/ai/applicationAssistantService.js';
import { tailorResumeContent } from '../services/ai/tailoringService.js';

/**
 * @desc    Generate personalized AI cover letter
 * @route   POST /api/application-assistant/cover-letter
 * @access  Private
 */
export const createCoverLetter = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      resumeId,
      jobId,
      targetRole,
      targetCompany = '',
      applicationType = 'full_time',
      tone = 'professional',
      jobDescription = '',
      saveDocument = true,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Target role is required to generate a cover letter.',
      });
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    let effectiveJobDescription = jobDescription;
    let effectiveCompany = targetCompany;
    if (jobId) {
      const jobDoc = await Job.findById(jobId);
      if (jobDoc) {
        if (!effectiveJobDescription) effectiveJobDescription = jobDoc.description;
        if (!effectiveCompany) effectiveCompany = jobDoc.company;
      }
    }

    const coverLetterData = await generateCoverLetter({
      targetRole: targetRole.trim(),
      targetCompany: effectiveCompany.trim(),
      applicationType,
      tone,
      jobDescription: effectiveJobDescription,
      resumeText: resume ? resume.extractedText || '' : '',
    });

    let savedDoc = null;
    if (saveDocument) {
      savedDoc = await ApplicationDocument.create({
        user: userId,
        job: jobId || null,
        resume: resume ? resume._id : null,
        documentType: 'COVER_LETTER',
        title: coverLetterData.title,
        content: coverLetterData.fullLetterText,
        metadata: {
          tone,
          targetCompany: effectiveCompany.trim(),
          targetRole: targetRole.trim(),
          applicationType,
          wordCount: coverLetterData.wordCount,
          alignmentHighlights: coverLetterData.alignmentHighlights,
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Cover letter generated successfully.',
      coverLetter: coverLetterData,
      document: savedDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate recruiter outreach messages (LinkedIn, follow-up, referral)
 * @route   POST /api/application-assistant/outreach
 * @access  Private
 */
export const createRecruiterOutreach = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      outreachType = 'linkedin_connection',
      targetRole,
      targetCompany = '',
      tone = 'professional',
      recipientRole = 'Recruiter',
      resumeId,
      saveDocument = true,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Target role is required to generate outreach messaging.',
      });
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    const outreachData = await generateRecruiterOutreach({
      outreachType,
      targetRole: targetRole.trim(),
      targetCompany: targetCompany.trim(),
      tone,
      recipientRole,
      resumeText: resume ? resume.extractedText || '' : '',
    });

    let savedDoc = null;
    if (saveDocument) {
      savedDoc = await ApplicationDocument.create({
        user: userId,
        resume: resume ? resume._id : null,
        documentType: 'RECRUITER_MESSAGE',
        title: `Outreach: ${targetRole} at ${targetCompany || 'Target Employer'} (${outreachType})`,
        content: outreachData.messageText,
        metadata: {
          tone,
          targetCompany: targetCompany.trim(),
          targetRole: targetRole.trim(),
          outreachType,
          suggestedPlatform: outreachData.suggestedPlatform,
          characterCount: outreachData.characterCount,
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Outreach message generated successfully.',
      outreach: outreachData,
      document: savedDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate application email draft
 * @route   POST /api/application-assistant/email
 * @access  Private
 */
export const createApplicationEmail = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      targetRole,
      targetCompany = '',
      jobDescription = '',
      resumeId,
      saveDocument = true,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Target role is required.',
      });
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    const emailData = await generateApplicationEmail({
      targetRole: targetRole.trim(),
      targetCompany: targetCompany.trim(),
      jobDescription,
      resumeText: resume ? resume.extractedText || '' : '',
    });

    let savedDoc = null;
    if (saveDocument) {
      savedDoc = await ApplicationDocument.create({
        user: userId,
        resume: resume ? resume._id : null,
        documentType: 'APPLICATION_EMAIL',
        title: `Application Email: ${targetRole} at ${targetCompany || 'Target Employer'}`,
        content: emailData.fullEmailText,
        metadata: {
          targetCompany: targetCompany.trim(),
          targetRole: targetRole.trim(),
          subject: emailData.subject,
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Application email generated successfully.',
      email: emailData,
      document: savedDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate answers to application questions
 * @route   POST /api/application-assistant/answer
 * @access  Private
 */
export const createApplicationAnswer = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      question,
      targetRole = 'Software Engineer',
      targetCompany = '',
      resumeId,
      saveDocument = true,
    } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Question prompt is required.',
      });
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    const answerData = await generateApplicationAnswer({
      question: question.trim(),
      targetRole: targetRole.trim(),
      targetCompany: targetCompany.trim(),
      resumeText: resume ? resume.extractedText || '' : '',
    });

    let savedDoc = null;
    if (saveDocument) {
      savedDoc = await ApplicationDocument.create({
        user: userId,
        resume: resume ? resume._id : null,
        documentType: 'APPLICATION_ANSWER',
        title: `Answer: ${question.trim().slice(0, 50)}...`,
        content: answerData.answerText,
        metadata: {
          questionPrompt: question.trim(),
          targetRole: targetRole.trim(),
          frameworkUsed: answerData.frameworkUsed,
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Question response generated successfully.',
      answer: answerData,
      document: savedDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Tailor a resume for a job and save as separate ResumeVersion
 * @route   POST /api/application-assistant/tailor-resume
 * @access  Private
 */
export const tailorResumeForJob = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { resumeId, jobId, jobDescription = '', targetRole = '' } = req.body;

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume first.',
      });
    }

    let effectiveJobDescription = jobDescription;
    let effectiveRole = targetRole;
    let companyName = '';

    if (jobId) {
      const jobDoc = await Job.findById(jobId);
      if (jobDoc) {
        if (!effectiveJobDescription) effectiveJobDescription = jobDoc.description;
        if (!effectiveRole) effectiveRole = jobDoc.title;
        companyName = jobDoc.company;
      }
    }

    if (!effectiveJobDescription || !effectiveJobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Job description is required to tailor a resume version.',
      });
    }

    // Call existing Resume Studio tailoring service from Phase 2
    const tailored = await tailorResumeContent({
      resumeText: resume.extractedText || '',
      jobDescription: effectiveJobDescription,
    });

    // Save as dedicated ResumeVersion without overwriting original
    const newVersion = await ResumeVersion.create({
      user: userId,
      sourceResume: resume._id,
      versionName: `Tailored: ${effectiveRole || 'Role'}${companyName ? ` (${companyName})` : ''}`,
      targetRole: effectiveRole || 'Target Role',
      professionalSummary: tailored.summary || '',
      skills: Array.isArray(tailored.skills) ? tailored.skills : [],
      experience: Array.isArray(tailored.experience) ? tailored.experience : [],
      projects: Array.isArray(tailored.projects) ? tailored.projects : [],
    });

    res.status(201).json({
      success: true,
      message: 'Tailored resume version created in Resume Studio.',
      version: newVersion,
      tailoredSummary: tailored.summary,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's application documents
 * @route   GET /api/application-documents
 * @access  Private
 */
export const getApplicationDocuments = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { type } = req.query;

    const filter = { user: userId };
    if (type) {
      filter.documentType = type.toUpperCase();
    }

    const documents = await ApplicationDocument.find(filter)
      .sort({ createdAt: -1 })
      .populate('job', 'title company location');

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application document
 * @route   GET /api/application-documents/:id
 * @access  Private
 */
export const getApplicationDocumentById = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const document = await ApplicationDocument.findOne({
      _id: req.params.id,
      user: userId,
    }).populate('job', 'title company location');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application document content
 * @route   PUT /api/application-documents/:id
 * @access  Private
 */
export const updateApplicationDocument = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { title, content } = req.body;

    const document = await ApplicationDocument.findOneAndUpdate(
      { _id: req.params.id, user: userId },
      { $set: { title, content } },
      { new: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Document updated successfully.',
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete application document
 * @route   DELETE /api/application-documents/:id
 * @access  Private
 */
export const deleteApplicationDocument = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const document = await ApplicationDocument.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
