import aiProvider from './aiProvider.js';
import {
  RESUME_STUDIO_SYSTEM_PROMPT,
  buildSummaryImprovementPrompt,
  buildBulletImprovementPrompt,
  buildSkillsSuggestionsPrompt,
} from './promptTemplates.js';

class ResumeStudioService {
  /**
   * Rewrite and elevate professional summary
   * @param {string} summary
   * @param {string} targetRole
   * @returns {Promise<Object>}
   */
  async improveSummary(summary, targetRole) {
    if (!summary || summary.trim().length < 10) {
      throw new Error('Please enter a summary of at least 10 characters to improve.');
    }

    const prompt = buildSummaryImprovementPrompt(summary, targetRole);
    const result = await aiProvider.generateJSON(prompt, RESUME_STUDIO_SYSTEM_PROMPT);

    return {
      improvedSummary: result.improvedSummary || summary,
      keyHighlights: Array.isArray(result.keyHighlights) ? result.keyHighlights : [],
      improvementNotes: result.improvementNotes || '',
    };
  }

  /**
   * Rephrase a bullet point using the Google XYZ formula
   * @param {string} bulletText
   * @param {string} targetRole
   * @returns {Promise<Object>}
   */
  async improveBulletPoint(bulletText, targetRole) {
    if (!bulletText || bulletText.trim().length < 5) {
      throw new Error('Please enter a bullet point to rephrase.');
    }

    const prompt = buildBulletImprovementPrompt(bulletText, targetRole);
    const result = await aiProvider.generateJSON(prompt, RESUME_STUDIO_SYSTEM_PROMPT);

    return {
      improvedBullet: result.improvedBullet || bulletText,
      alternatives: Array.isArray(result.alternatives) ? result.alternatives : [],
      formulaBreakdown: result.formulaBreakdown || {},
    };
  }

  /**
   * Suggest high-demand skills for a target role
   * @param {string} targetRole
   * @param {string[]} existingSkills
   * @returns {Promise<Object>}
   */
  async suggestSkills(targetRole, existingSkills = []) {
    const prompt = buildSkillsSuggestionsPrompt(targetRole || 'Software Professional', existingSkills);
    const result = await aiProvider.generateJSON(prompt, RESUME_STUDIO_SYSTEM_PROMPT);

    return {
      recommendedSkills: Array.isArray(result.recommendedSkills) ? result.recommendedSkills : [],
      industryKeywords: Array.isArray(result.industryKeywords) ? result.industryKeywords : [],
      rationale: result.rationale || '',
    };
  }

  /**
   * Parse raw resume text into structured ResumeStudio fields
   * @param {string} resumeText
   * @returns {Promise<Object>}
   */
  async parseResumeTextToStructured(resumeText) {
    if (!resumeText || resumeText.trim().length < 30) {
      throw new Error('Resume content is too short to parse.');
    }

    const prompt = `
Parse this resume text into a clean structured resume JSON object.
Schema:
{
  "fullName": string,
  "email": string,
  "phone": string,
  "location": string,
  "linkedin": string,
  "github": string,
  "targetRole": string,
  "professionalSummary": string,
  "skills": string[],
  "experience": [
    {
      "company": string,
      "role": string,
      "location": string,
      "startDate": string,
      "endDate": string,
      "current": boolean,
      "description": string[] (individual bullet points)
    }
  ],
  "education": [
    {
      "institution": string,
      "degree": string,
      "fieldOfStudy": string,
      "startDate": string,
      "endDate": string
    }
  ],
  "projects": [
    {
      "title": string,
      "technologies": string[],
      "link": string,
      "description": string[]
    }
  ]
}

--- RESUME TEXT ---
${resumeText}
`;

    const result = await aiProvider.generateJSON(prompt, RESUME_STUDIO_SYSTEM_PROMPT);
    return result;
  }
}

export const resumeStudioService = new ResumeStudioService();
export default resumeStudioService;
