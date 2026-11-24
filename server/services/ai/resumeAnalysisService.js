import aiProvider from './aiProvider.js';
import {
  RESUME_ANALYSIS_SYSTEM_PROMPT,
  buildResumeAnalysisPrompt,
} from './promptTemplates.js';

class ResumeAnalysisService {
  /**
   * Run full AI analysis on resume plain text
   * @param {string} resumeText
   * @returns {Promise<Object>}
   */
  async analyzeResume(resumeText) {
    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 40) {
      throw new Error(
        'The resume content is too short or empty for AI analysis. Please ensure the uploaded file contains readable text.'
      );
    }

    const prompt = buildResumeAnalysisPrompt(resumeText);
    const result = await aiProvider.generateJSON(prompt, RESUME_ANALYSIS_SYSTEM_PROMPT);

    // Sanitize and validate scores
    const overallScore = Math.min(100, Math.max(0, Math.round(Number(result.overallScore) || 70)));
    const atsScore = Math.min(100, Math.max(0, Math.round(Number(result.atsScore) || 68)));
    const contentScore = Math.min(100, Math.max(0, Math.round(Number(result.contentScore) || 72)));
    const structureScore = Math.min(100, Math.max(0, Math.round(Number(result.structureScore) || 75)));

    return {
      overallScore,
      atsScore,
      contentScore,
      structureScore,
      summary: result.summary || 'Resume analyzed successfully.',
      skills: {
        technical: Array.isArray(result.skills?.technical) ? result.skills.technical : [],
        soft: Array.isArray(result.skills?.soft) ? result.skills.soft : [],
        missingRecommended: Array.isArray(result.skills?.missingRecommended)
          ? result.skills.missingRecommended
          : [],
      },
      sectionAnalysis: Array.isArray(result.sectionAnalysis)
        ? result.sectionAnalysis.map((sec) => ({
            sectionName: sec.sectionName || 'Section',
            score: Math.min(100, Math.max(0, Math.round(Number(sec.score) || 70))),
            feedback: sec.feedback || '',
          }))
        : [],
      strengths: Array.isArray(result.strengths) ? result.strengths : [],
      weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
      suggestions: Array.isArray(result.suggestions)
        ? result.suggestions.map((sug) => ({
            category: sug.category || 'Impact & Metrics',
            issue: sug.issue || '',
            recommendation: sug.recommendation || '',
            originalText: sug.originalText || '',
            improvedText: sug.improvedText || '',
          }))
        : [],
    };
  }
}

export const resumeAnalysisService = new ResumeAnalysisService();
export default resumeAnalysisService;
