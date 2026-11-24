import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import JobMatch from '../models/JobMatch.js';
import interviewService from '../services/ai/interviewService.js';

/**
 * @desc    Start a new AI mock interview session
 * @route   POST /api/interviews/start
 * @access  Private
 */
export const startInterview = async (req, res, next) => {
  try {
    const {
      targetRole,
      experienceLevel,
      interviewType,
      difficulty,
      targetQuestionCount,
      resumeId,
      jobMatchId,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a target job role for the interview.',
      });
    }

    let resumeContext = '';
    let validatedResumeId = null;
    if (resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
      if (resume) {
        validatedResumeId = resume._id;
        resumeContext = resume.extractedText || '';
      }
    }

    let jobDescription = '';
    let validatedJobMatchId = null;
    if (jobMatchId) {
      const jm = await JobMatch.findOne({ _id: jobMatchId, user: req.user._id });
      if (jm) {
        validatedJobMatchId = jm._id;
        jobDescription = jm.jobDescription || '';
      }
    }

    const interviewContext = {
      targetRole: targetRole.trim(),
      experienceLevel: experienceLevel || 'Mid-Level',
      interviewType: interviewType || 'Technical',
      difficulty: difficulty || 'Moderate',
      resumeContext,
      jobDescription,
    };

    // Generate first question
    const firstQ = await interviewService.generateNextQuestion(interviewContext, []);

    const interview = await Interview.create({
      user: req.user._id,
      resume: validatedResumeId,
      jobMatch: validatedJobMatchId,
      targetRole: targetRole.trim(),
      experienceLevel: experienceLevel || 'Mid-Level',
      interviewType: interviewType || 'Technical',
      difficulty: difficulty || 'Moderate',
      targetQuestionCount: Math.min(10, Math.max(3, parseInt(targetQuestionCount, 10) || 5)),
      currentQuestionIndex: 0,
      exchanges: [
        {
          questionNumber: 1,
          question: firstQ.question,
          category: firstQ.category,
        },
      ],
      status: 'IN_PROGRESS',
    });

    res.status(201).json({
      success: true,
      message: 'Interview session started',
      interview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit an answer to the current question and generate the next question
 * @route   POST /api/interviews/:id/answer
 * @access  Private
 */
export const submitAnswer = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found or unauthorized.',
      });
    }

    if (interview.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'This interview has already concluded.',
      });
    }

    const { answer } = req.body;
    if (!answer || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an answer before advancing to the next question.',
      });
    }

    const currentIndex = interview.currentQuestionIndex;
    if (!interview.exchanges[currentIndex]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question state.',
      });
    }

    // Record candidate's answer
    interview.exchanges[currentIndex].candidateAnswer = answer.trim();
    interview.exchanges[currentIndex].answeredAt = new Date();

    // Check if this was the final question
    if (interview.exchanges.length >= interview.targetQuestionCount) {
      await interview.save();
      return res.status(200).json({
        success: true,
        message: 'All questions completed. Proceed to complete the interview evaluation.',
        interview,
        isFinished: true,
      });
    }

    // Build interview context
    let resumeContext = '';
    if (interview.resume) {
      const resume = await Resume.findById(interview.resume);
      if (resume) resumeContext = resume.extractedText || '';
    }

    let jobDescription = '';
    if (interview.jobMatch) {
      const jm = await JobMatch.findById(interview.jobMatch);
      if (jm) jobDescription = jm.jobDescription || '';
    }

    const interviewContext = {
      targetRole: interview.targetRole,
      experienceLevel: interview.experienceLevel,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      resumeContext,
      jobDescription,
    };

    // Generate next question considering previous exchanges
    const nextQ = await interviewService.generateNextQuestion(
      interviewContext,
      interview.exchanges
    );

    interview.exchanges.push({
      questionNumber: interview.exchanges.length + 1,
      question: nextQ.question,
      category: nextQ.category,
    });
    interview.currentQuestionIndex += 1;

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Answer saved and next question generated',
      interview,
      isFinished: false,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete interview and generate comprehensive Bar Raiser evaluation
 * @route   POST /api/interviews/:id/complete
 * @access  Private
 */
export const completeInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found or unauthorized.',
      });
    }

    if (interview.status === 'COMPLETED' && interview.evaluation?.overallScore !== undefined) {
      return res.status(200).json({
        success: true,
        message: 'Interview evaluation already completed',
        interview,
      });
    }

    const interviewContext = {
      targetRole: interview.targetRole,
      experienceLevel: interview.experienceLevel,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
    };

    // Run AI Evaluation
    const evaluation = await interviewService.evaluateInterview(
      interviewContext,
      interview.exchanges
    );

    interview.evaluation = evaluation;
    interview.overallScore = evaluation.overallScore;
    interview.status = 'COMPLETED';
    interview.completedAt = new Date();

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Interview evaluated successfully',
      interview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's past interviews
 * @route   GET /api/interviews
 * @access  Private
 */
export const getUserInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single interview details by ID
 * @route   GET /api/interviews/:id
 * @access  Private
 */
export const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview record not found',
      });
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an interview session
 * @route   DELETE /api/interviews/:id
 * @access  Private
 */
export const deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found or unauthorized to delete',
      });
    }

    await interview.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Interview session deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
