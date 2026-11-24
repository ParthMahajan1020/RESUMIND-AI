import aiProvider from './aiProvider.js';
import {
  SKILL_ASSESSMENT_SYSTEM_PROMPT,
  buildSkillQuestionsPrompt,
  buildSkillEvaluationPrompt,
} from './promptTemplates.js';

class SkillAssessmentService {
  /**
   * Generate assessment questions for a skill
   * @param {string} skill - Technology/domain name
   * @param {string} difficulty - 'Beginner' | 'Intermediate' | 'Advanced'
   * @param {number} count - 3 to 10 questions
   * @param {string} resumeContext - Optional candidate resume context
   * @returns {Promise<Array<Object>>}
   */
  async generateQuestions(skill, difficulty = 'Intermediate', count = 5, resumeContext = '') {
    if (!skill || !skill.trim()) {
      throw new Error('A valid skill name is required to generate assessment questions.');
    }

    const validatedCount = Math.min(10, Math.max(3, parseInt(count, 10) || 5));
    const prompt = buildSkillQuestionsPrompt(skill.trim(), difficulty, validatedCount, resumeContext);

    const result = await aiProvider.generateJSON(prompt, SKILL_ASSESSMENT_SYSTEM_PROMPT);

    if (!result || !Array.isArray(result.questions) || result.questions.length === 0) {
      throw new Error('AI could not generate valid questions for the requested skill. Please try again.');
    }

    return result.questions.map((q, idx) => ({
      id: q.id || `q${idx + 1}`,
      type: q.type || 'multiple_choice',
      prompt: q.prompt || '',
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswer: q.correctAnswer || '',
      evaluationCriteria: q.evaluationCriteria || '',
    }));
  }

  /**
   * Evaluate candidate submitted answers
   * @param {string} skill
   * @param {string} difficulty
   * @param {Array<Object>} questionsWithAnswers
   * @returns {Promise<Object>}
   */
  async evaluateAssessment(skill, difficulty, questionsWithAnswers) {
    const prompt = buildSkillEvaluationPrompt(skill, difficulty, questionsWithAnswers);
    const result = await aiProvider.generateJSON(prompt, SKILL_ASSESSMENT_SYSTEM_PROMPT);

    // Backend validation of score and level
    let rawScore = Math.round(Number(result.score));
    if (isNaN(rawScore) || rawScore < 0) rawScore = 0;
    if (rawScore > 100) rawScore = 100;

    let proficiencyLevel = 'Developing';
    if (rawScore >= 90) proficiencyLevel = 'Advanced';
    else if (rawScore >= 75) proficiencyLevel = 'Proficient';
    else if (rawScore >= 60) proficiencyLevel = 'Intermediate';
    else if (rawScore >= 40) proficiencyLevel = 'Developing';
    else proficiencyLevel = 'Beginner';

    const evaluatedAnswers = Array.isArray(result.evaluatedAnswers)
      ? result.evaluatedAnswers.map((ea) => ({
          questionId: ea.questionId,
          isCorrect: Boolean(ea.isCorrect),
          score: Math.min(100, Math.max(0, Math.round(Number(ea.score) || 0))),
          feedback: ea.feedback || '',
        }))
      : [];

    return {
      score: rawScore,
      proficiencyLevel,
      evaluatedAnswers,
      strengths: Array.isArray(result.strengths) ? result.strengths : [],
      weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
      recommendedTopics: Array.isArray(result.recommendedTopics) ? result.recommendedTopics : [],
    };
  }
}

export const skillAssessmentService = new SkillAssessmentService();
export default skillAssessmentService;
