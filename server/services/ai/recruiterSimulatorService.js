import { executeGeminiWithFallback } from './aiProvider.js';
import {
  RECRUITER_SIMULATOR_SYSTEM_PROMPT,
  buildRecruiterSimulationPrompt,
} from './promptTemplates.js';

/**
 * Run recruiter simulation screening on a candidate's resume
 */
export const runRecruiterSimulation = async ({
  targetRole,
  experienceLevel,
  company,
  jobDescription,
  resumeText,
  verifiedSkills = [],
}) => {
  if (!targetRole || !resumeText) {
    throw new Error('Target role and resume text are required for recruiter screening.');
  }

  const prompt = buildRecruiterSimulationPrompt({
    targetRole,
    experienceLevel,
    company,
    jobDescription,
    resumeText,
    verifiedSkills,
  });

  const rawResult = await executeGeminiWithFallback({
    systemInstruction: RECRUITER_SIMULATOR_SYSTEM_PROMPT,
    prompt,
    temperature: 0.3,
  });

  // Sanitize and ensure fallback scores/values
  const recruiterScore = Math.min(100, Math.max(0, Number(rawResult.recruiterScore) || 70));
  let simulatedDecision = rawResult.simulatedDecision;
  const validDecisions = ['STRONG_SHORTLIST', 'SHORTLIST', 'NEEDS_IMPROVEMENT', 'UNLIKELY_TO_SHORTLIST'];
  if (!validDecisions.includes(simulatedDecision)) {
    if (recruiterScore >= 85) simulatedDecision = 'STRONG_SHORTLIST';
    else if (recruiterScore >= 70) simulatedDecision = 'SHORTLIST';
    else if (recruiterScore >= 50) simulatedDecision = 'NEEDS_IMPROVEMENT';
    else simulatedDecision = 'UNLIKELY_TO_SHORTLIST';
  }

  return {
    recruiterScore,
    simulatedDecision,
    decisionReasoning: rawResult.decisionReasoning || 'Candidate profile evaluated against core competencies and market screening standards.',
    strengths: Array.isArray(rawResult.strengths) ? rawResult.strengths : [],
    weaknesses: Array.isArray(rawResult.weaknesses) ? rawResult.weaknesses : [],
    redFlags: Array.isArray(rawResult.redFlags) ? rawResult.redFlags : [],
    missingQualifications: Array.isArray(rawResult.missingQualifications) ? rawResult.missingQualifications : [],
    weakProjectDescriptions: Array.isArray(rawResult.weakProjectDescriptions) ? rawResult.weakProjectDescriptions : [],
    missingMeasurableAchievements: Array.isArray(rawResult.missingMeasurableAchievements) ? rawResult.missingMeasurableAchievements : [],
    rejectionReasons: Array.isArray(rawResult.rejectionReasons) ? rawResult.rejectionReasons : [],
    recommendations: Array.isArray(rawResult.recommendations) ? rawResult.recommendations : [],
    detailedEvaluation: {
      resumeRelevanceScore: Number(rawResult.detailedEvaluation?.resumeRelevanceScore) || recruiterScore,
      technicalSkillsScore: Number(rawResult.detailedEvaluation?.technicalSkillsScore) || recruiterScore,
      experienceScore: Number(rawResult.detailedEvaluation?.experienceScore) || recruiterScore,
      projectsScore: Number(rawResult.detailedEvaluation?.projectsScore) || recruiterScore,
      clarityAndAtsScore: Number(rawResult.detailedEvaluation?.clarityAndAtsScore) || 80,
      executiveSummary: rawResult.detailedEvaluation?.executiveSummary || '',
    },
  };
};
