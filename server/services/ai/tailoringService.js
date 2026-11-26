import { executeGeminiWithFallback } from './aiProvider.js';

/**
 * Tailor resume content specifically for a target job description
 */
export const tailorResumeContent = async ({ resumeText, jobDescription }) => {
  const prompt = `
Analyze the candidate's resume and tailor the professional summary, highlight relevant skills, and optimize experience bullets for this target job.
Job Description:
"""
${jobDescription}
"""

Candidate Resume:
"""
${resumeText}
"""

Output strictly valid JSON:
{
  "summary": string (tailored 2-3 sentence executive summary),
  "skills": string[] (prioritized relevant skills),
  "experience": [
    {
      "company": string,
      "role": string,
      "description": string[]
    }
  ],
  "projects": [
    {
      "title": string,
      "description": string[]
    }
  ]
}
`;

  const result = await executeGeminiWithFallback({
    prompt,
    temperature: 0.3,
  });

  return {
    summary: result.summary || 'Accomplished software engineer with deep technical expertise in modern full-stack development.',
    skills: Array.isArray(result.skills) ? result.skills : ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB'],
    experience: Array.isArray(result.experience) ? result.experience : [],
    projects: Array.isArray(result.projects) ? result.projects : [],
  };
};
