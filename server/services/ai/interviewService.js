import aiProvider from './aiProvider.js';
import {
  INTERVIEW_SYSTEM_PROMPT,
  buildInterviewQuestionPrompt,
  buildInterviewEvaluationPrompt,
} from './promptTemplates.js';

class InterviewService {
  /**
   * Formulate the next contextual question in the interview
   * @param {Object} interviewContext - { targetRole, experienceLevel, interviewType, difficulty, resumeContext, jobDescription }
   * @param {Array<Object>} previousExchanges
   * @returns {Promise<Object>} { questionNumber, question, category, contextOrFollowup }
   */
  async generateNextQuestion(interviewContext, previousExchanges = []) {
    const prompt = buildInterviewQuestionPrompt(interviewContext, previousExchanges);
    const result = await aiProvider.generateJSON(prompt, INTERVIEW_SYSTEM_PROMPT);

    return {
      questionNumber: previousExchanges.length + 1,
      question:
        result.question ||
        `Could you describe a challenging technical problem you solved while working as a ${interviewContext.targetRole}?`,
      category: result.category || 'technical',
      contextOrFollowup: result.contextOrFollowup || '',
    };
  }

  /**
   * Perform comprehensive Bar Raiser evaluation after interview completion
   * @param {Object} interviewContext
   * @param {Array<Object>} allExchanges
   * @returns {Promise<Object>}
   */
  async evaluateInterview(interviewContext, allExchanges = []) {
    const prompt = buildInterviewEvaluationPrompt(interviewContext, allExchanges);
    const result = await aiProvider.generateJSON(prompt, INTERVIEW_SYSTEM_PROMPT);

    const overallScore = Math.min(100, Math.max(0, Math.round(Number(result.overallScore) || 70)));
    const technicalScore = Math.min(100, Math.max(0, Math.round(Number(result.technicalScore) || 70)));
    const communicationScore = Math.min(100, Math.max(0, Math.round(Number(result.communicationScore) || 75)));
    const problemSolvingScore = Math.min(100, Math.max(0, Math.round(Number(result.problemSolvingScore) || 72)));

    return {
      overallScore,
      technicalScore,
      communicationScore,
      problemSolvingScore,
      summary: result.summary || 'Interview concluded and evaluated successfully.',
      strongAnswers: Array.isArray(result.strongAnswers) ? result.strongAnswers : [],
      weakAnswers: Array.isArray(result.weakAnswers) ? result.weakAnswers : [],
      suggestedImprovedAnswers: Array.isArray(result.suggestedImprovedAnswers)
        ? result.suggestedImprovedAnswers.map((s) => ({
            question: s.question || '',
            candidateResponse: s.candidateResponse || '',
            betterModelResponse: s.betterModelResponse || '',
          }))
        : [],
      areasRequiringImprovement: Array.isArray(result.areasRequiringImprovement)
        ? result.areasRequiringImprovement
        : [],
      recommendedPreparationTopics: Array.isArray(result.recommendedPreparationTopics)
        ? result.recommendedPreparationTopics
        : [],
    };
  }
}

export const interviewService = new InterviewService();
export default interviewService;
