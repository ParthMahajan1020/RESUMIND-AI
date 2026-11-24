import aiProvider from './aiProvider.js';
import {
  JOB_MATCH_SYSTEM_PROMPT,
  buildJobMatchPrompt,
} from './promptTemplates.js';

class JobMatchService {
  /**
   * Evaluate candidate resume against a job description
   * @param {string} resumeText
   * @param {string} jobTitle
   * @param {string} companyName
   * @param {string} jobDescription
   * @returns {Promise<Object>}
   */
  async evaluateFit(resumeText, jobTitle, companyName, jobDescription) {
    if (!resumeText || resumeText.trim().length < 30) {
      throw new Error(
        'The candidate resume contains insufficient text for job matching.'
      );
    }

    if (!jobDescription || jobDescription.trim().length < 30) {
      throw new Error(
        'Please provide a detailed job description (minimum 30 characters).'
      );
    }

    const prompt = buildJobMatchPrompt(
      resumeText,
      jobTitle,
      companyName,
      jobDescription
    );

    const result = await aiProvider.generateJSON(prompt, JOB_MATCH_SYSTEM_PROMPT);

    const matchScore = Math.min(
      100,
      Math.max(0, Math.round(Number(result.matchScore) || 60))
    );

    return {
      matchScore,
      summary: result.summary || 'Fit analysis completed successfully.',
      matchingSkills: Array.isArray(result.matchingSkills) ? result.matchingSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
      partialMatches: Array.isArray(result.partialMatches)
        ? result.partialMatches.map((item) => ({
            skill: item.skill || '',
            reason: item.reason || '',
          }))
        : [],
      experienceMatch: {
        score: Math.min(
          100,
          Math.max(0, Math.round(Number(result.experienceMatch?.score) || 70))
        ),
        assessment: result.experienceMatch?.assessment || '',
      },
      educationMatch: {
        score: Math.min(
          100,
          Math.max(0, Math.round(Number(result.educationMatch?.score) || 75))
        ),
        assessment: result.educationMatch?.assessment || '',
      },
      recommendations: Array.isArray(result.recommendations)
        ? result.recommendations
        : [],
    };
  }
}

export const jobMatchService = new JobMatchService();
export default jobMatchService;
