import SkillAssessment from '../models/SkillAssessment.js';
import Resume from '../models/Resume.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import skillAssessmentService from '../services/ai/skillAssessmentService.js';

/**
 * @desc    Generate a new skill assessment
 * @route   POST /api/skill-assessments/generate
 * @access  Private
 */
export const generateAssessment = async (req, res, next) => {
  try {
    const { skill, difficulty, questionCount, resumeId } = req.body;

    if (!skill || !skill.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a skill to assess.',
      });
    }

    let resumeContext = '';
    let validatedResumeId = null;

    if (resumeId) {
      const resume = await Resume.findOne({
        _id: resumeId,
        user: req.user._id,
      });
      if (resume) {
        validatedResumeId = resume._id;
        resumeContext = resume.extractedText || '';
      }
    }

    // Call AI service to generate questions
    const questions = await skillAssessmentService.generateQuestions(
      skill,
      difficulty || 'Intermediate',
      questionCount || 5,
      resumeContext
    );

    // Save assessment in IN_PROGRESS state
    const assessment = await SkillAssessment.create({
      user: req.user._id,
      resume: validatedResumeId,
      skill: skill.trim(),
      difficulty: difficulty || 'Intermediate',
      questions,
      status: 'IN_PROGRESS',
    });

    // Sanitized questions for client (strip answers and evaluation criteria)
    const clientQuestions = questions.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options || [],
    }));

    res.status(201).json({
      success: true,
      message: 'Assessment generated successfully',
      assessment: {
        _id: assessment._id,
        skill: assessment.skill,
        difficulty: assessment.difficulty,
        questionCount: clientQuestions.length,
        questions: clientQuestions,
        status: assessment.status,
        createdAt: assessment.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit candidate answers for evaluation
 * @route   POST /api/skill-assessments/:id/submit
 * @access  Private
 */
export const submitAssessment = async (req, res, next) => {
  try {
    const assessment = await SkillAssessment.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: 'Skill assessment not found or unauthorized.',
      });
    }

    if (assessment.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'This assessment has already been evaluated and completed.',
      });
    }

    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide submitted answers for the assessment questions.',
      });
    }

    // Map candidate answers against stored questions
    const answersMap = new Map();
    answers.forEach((ans) => {
      if (ans && ans.questionId) {
        answersMap.set(String(ans.questionId), String(ans.userAnswer || ''));
      }
    });

    const questionsWithAnswers = assessment.questions.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      correctAnswer: q.correctAnswer,
      evaluationCriteria: q.evaluationCriteria,
      userAnswer: answersMap.get(String(q.id)) || 'No answer provided',
    }));

    // AI Evaluation
    const evaluation = await skillAssessmentService.evaluateAssessment(
      assessment.skill,
      assessment.difficulty,
      questionsWithAnswers
    );

    // Merge evaluated answers with question records
    const evalMap = new Map();
    evaluation.evaluatedAnswers.forEach((ea) => {
      evalMap.set(String(ea.questionId), ea);
    });

    const finalAnswers = assessment.questions.map((q) => {
      const ea = evalMap.get(String(q.id)) || {};
      const userAns = answersMap.get(String(q.id)) || '';

      // Fallback exact match check for MCQ if AI didn't catch it
      let isCorrect = ea.isCorrect;
      if (q.type === 'multiple_choice' && userAns.trim() && q.correctAnswer.trim()) {
        if (userAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
          isCorrect = true;
        }
      }

      return {
        questionId: q.id,
        userAnswer: userAns,
        isCorrect: isCorrect || false,
        score: ea.score !== undefined ? ea.score : (isCorrect ? 100 : 0),
        feedback: ea.feedback || (isCorrect ? 'Correct answer.' : `Correct answer was: ${q.correctAnswer}`),
      };
    });

    assessment.answers = finalAnswers;
    assessment.score = evaluation.score;
    assessment.proficiencyLevel = evaluation.proficiencyLevel;
    assessment.strengths = evaluation.strengths;
    assessment.weaknesses = evaluation.weaknesses;
    assessment.recommendedTopics = evaluation.recommendedTopics;
    assessment.status = 'COMPLETED';
    assessment.completedAt = new Date();

    await assessment.save();

    res.status(200).json({
      success: true,
      message: 'Assessment evaluated and completed successfully',
      assessment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's skill assessments history
 * @route   GET /api/skill-assessments
 * @access  Private
 */
export const getUserAssessments = async (req, res, next) => {
  try {
    const assessments = await SkillAssessment.find({ user: req.user._id })
      .select('-questions.correctAnswer -questions.evaluationCriteria')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single skill assessment details by ID
 * @route   GET /api/skill-assessments/:id
 * @access  Private
 */
export const getAssessmentById = async (req, res, next) => {
  try {
    const assessment = await SkillAssessment.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: 'Assessment not found or unauthorized.',
      });
    }

    // If assessment is still IN_PROGRESS, do not expose correct answers
    if (assessment.status === 'IN_PROGRESS') {
      const sanitized = assessment.toObject();
      sanitized.questions = sanitized.questions.map((q) => {
        const { correctAnswer, evaluationCriteria, ...safeQ } = q;
        return safeQ;
      });
      return res.status(200).json({
        success: true,
        assessment: sanitized,
      });
    }

    res.status(200).json({
      success: true,
      assessment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get combined summary of resume claimed vs verified skills
 * @route   GET /api/skill-assessments/skills/summary
 * @access  Private
 */
export const getSkillsSummary = async (req, res, next) => {
  try {
    // 1. Get claimed skills from latest resume analysis or resume
    const latestAnalysis = await ResumeAnalysis.findOne({ user: req.user._id }).sort({
      createdAt: -1,
    });

    const claimedTechnical = latestAnalysis?.skills?.technical || [];
    const claimedSoft = latestAnalysis?.skills?.soft || [];
    const allClaimedSkills = Array.from(new Set([...claimedTechnical, ...claimedSoft]));

    // 2. Get verified skills from completed assessments
    const completedAssessments = await SkillAssessment.find({
      user: req.user._id,
      status: 'COMPLETED',
    }).sort({ createdAt: -1 });

    const verifiedSkillsMap = new Map();
    completedAssessments.forEach((asm) => {
      const existing = verifiedSkillsMap.get(asm.skill);
      if (!existing || (asm.score && asm.score > (existing.score || 0))) {
        verifiedSkillsMap.set(asm.skill, {
          skill: asm.skill,
          difficulty: asm.difficulty,
          score: asm.score,
          proficiencyLevel: asm.proficiencyLevel,
          verifiedAt: asm.completedAt || asm.updatedAt,
          assessmentId: asm._id,
        });
      }
    });

    const verifiedSkills = Array.from(verifiedSkillsMap.values());
    const verifiedSkillNames = new Set(verifiedSkills.map((v) => v.skill.toLowerCase()));

    // Distinguish claimed vs verified
    const unverifiedClaimedSkills = allClaimedSkills.filter(
      (skill) => !verifiedSkillNames.has(skill.toLowerCase())
    );

    res.status(200).json({
      success: true,
      summary: {
        totalClaimed: allClaimedSkills.length,
        totalVerified: verifiedSkills.length,
        claimedSkills: allClaimedSkills,
        unverifiedClaimedSkills,
        verifiedSkills,
      },
    });
  } catch (error) {
    next(error);
  }
};
