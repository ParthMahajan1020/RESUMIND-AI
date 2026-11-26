import { executeGeminiWithFallback } from './aiProvider.js';
import {
  COVER_LETTER_SYSTEM_PROMPT,
  buildCoverLetterPrompt,
  RECRUITER_OUTREACH_SYSTEM_PROMPT,
  buildRecruiterOutreachPrompt,
  APPLICATION_EMAIL_SYSTEM_PROMPT,
  buildApplicationEmailPrompt,
  APPLICATION_QUESTION_SYSTEM_PROMPT,
  buildApplicationQuestionPrompt,
} from './promptTemplates.js';

/**
 * Generate a personalized, authentic cover letter
 */
export const generateCoverLetter = async ({
  targetRole,
  targetCompany,
  applicationType,
  tone,
  jobDescription,
  resumeText,
}) => {
  const prompt = buildCoverLetterPrompt({
    targetRole,
    targetCompany,
    applicationType,
    tone,
    jobDescription,
    resumeText,
  });

  const result = await executeGeminiWithFallback({
    systemInstruction: COVER_LETTER_SYSTEM_PROMPT,
    prompt,
    temperature: 0.4,
  });

  const fullLetterText =
    result.fullLetterText ||
    `${result.salutation || 'Dear Hiring Team,'}\n\n${result.openingParagraph || ''}\n\n${(result.bodyParagraphs || []).join('\n\n')}\n\n${result.closingParagraph || ''}\n\n${result.signOff || 'Sincerely,'}`;

  return {
    title: result.title || `Cover Letter — ${targetRole} at ${targetCompany || 'Target Employer'}`,
    subject: result.subject || `Application for ${targetRole}`,
    salutation: result.salutation || 'Dear Hiring Team,',
    openingParagraph: result.openingParagraph || '',
    bodyParagraphs: Array.isArray(result.bodyParagraphs) ? result.bodyParagraphs : [],
    closingParagraph: result.closingParagraph || '',
    signOff: result.signOff || 'Sincerely,',
    fullLetterText: fullLetterText.trim(),
    wordCount: fullLetterText.trim().split(/\s+/).length,
    alignmentHighlights: Array.isArray(result.alignmentHighlights) ? result.alignmentHighlights : [],
  };
};

/**
 * Generate recruiter outreach messages (LinkedIn, email, follow-up)
 */
export const generateRecruiterOutreach = async ({
  outreachType,
  targetRole,
  targetCompany,
  tone,
  recipientRole,
  resumeText,
  candidateSummary,
}) => {
  const prompt = buildRecruiterOutreachPrompt({
    outreachType,
    targetRole,
    targetCompany,
    tone,
    recipientRole,
    resumeText,
    candidateSummary,
  });

  const result = await executeGeminiWithFallback({
    systemInstruction: RECRUITER_OUTREACH_SYSTEM_PROMPT,
    prompt,
    temperature: 0.5,
  });

  return {
    outreachType: result.outreachType || outreachType,
    subject: result.subject || `Inquiry regarding ${targetRole} opportunity at ${targetCompany}`,
    messageText: result.messageText || '',
    characterCount: result.messageText ? result.messageText.length : 0,
    suggestedPlatform: result.suggestedPlatform || 'LinkedIn',
    tips: Array.isArray(result.tips) ? result.tips : [],
  };
};

/**
 * Generate formal job application email
 */
export const generateApplicationEmail = async ({
  targetRole,
  targetCompany,
  jobDescription,
  resumeText,
}) => {
  const prompt = buildApplicationEmailPrompt({
    targetRole,
    targetCompany,
    jobDescription,
    resumeText,
  });

  const result = await executeGeminiWithFallback({
    systemInstruction: APPLICATION_EMAIL_SYSTEM_PROMPT,
    prompt,
    temperature: 0.3,
  });

  return {
    subject: result.subject || `Application: ${targetRole} — Resume Attached`,
    greeting: result.greeting || 'Dear Hiring Team,',
    body: result.body || '',
    closing: result.closing || 'Best regards,',
    fullEmailText: result.fullEmailText || `${result.greeting}\n\n${result.body}\n\n${result.closing}`,
    keySellingPoints: Array.isArray(result.keySellingPoints) ? result.keySellingPoints : [],
  };
};

/**
 * Generate answers to job application screening questions
 */
export const generateApplicationAnswer = async ({
  question,
  targetRole,
  targetCompany,
  resumeText,
}) => {
  const prompt = buildApplicationQuestionPrompt({
    question,
    targetRole,
    targetCompany,
    resumeText,
  });

  const result = await executeGeminiWithFallback({
    systemInstruction: APPLICATION_QUESTION_SYSTEM_PROMPT,
    prompt,
    temperature: 0.4,
  });

  return {
    question: result.question || question,
    answerText: result.answerText || '',
    frameworkUsed: result.frameworkUsed || 'STAR',
    keyThemes: Array.isArray(result.keyThemes) ? result.keyThemes : [],
    coachingTip: result.coachingTip || 'Deliver this response with concise emphasis on quantifiable outcomes.',
  };
};
