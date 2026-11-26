import { executeGeminiWithFallback } from './aiProvider.js';
import {
  COMPANY_RESEARCH_SYSTEM_PROMPT,
  buildCompanyResearchPrompt,
} from './promptTemplates.js';

/**
 * Generate comprehensive company intelligence and interview preparation report
 */
export const generateCompanyIntelligence = async ({
  companyName,
  officialWebsite,
  targetRole,
  jobDescription,
}) => {
  if (!companyName) {
    throw new Error('Company name is required for company research.');
  }

  const prompt = buildCompanyResearchPrompt({
    companyName,
    officialWebsite,
    targetRole,
    jobDescription,
  });

  const raw = await executeGeminiWithFallback({
    systemInstruction: COMPANY_RESEARCH_SYSTEM_PROMPT,
    prompt,
    temperature: 0.3,
  });

  const research = raw.research || {};

  // Standard safe sources
  const safeSources = Array.isArray(raw.sources) && raw.sources.length > 0
    ? raw.sources
    : [
        {
          title: `${companyName} Official Website`,
          url: officialWebsite || `https://www.google.com/search?q=${encodeURIComponent(companyName)}`,
          type: 'official',
        },
      ];

  // Preparation checklist
  const checklist = Array.isArray(raw.preparationChecklist) && raw.preparationChecklist.length > 0
    ? raw.preparationChecklist.map((item, idx) => ({
        id: item.id || `chk-${idx + 1}`,
        item: item.item || String(item),
        category: item.category || 'General',
        completed: false,
      }))
    : [
        { id: 'chk-1', item: `Read ${companyName} recent press releases and product launches`, category: 'Company Knowledge', completed: false },
        { id: 'chk-2', item: 'Review engineering blogs and open source projects', category: 'Tech Stack', completed: false },
        { id: 'chk-3', item: 'Formulate 3 strategic questions to ask the interviewers', category: 'Interview Strategy', completed: false },
        { id: 'chk-4', item: 'Practice 2 stories aligning with stated corporate culture values', category: 'Culture Fit', completed: false },
      ];

  return {
    companyName: raw.companyName || companyName,
    officialWebsite: raw.officialWebsite || officialWebsite || '',
    research: {
      overview: research.overview || `${companyName} is an operating enterprise in the tech and digital services sector.`,
      industry: research.industry || 'Technology & Software',
      foundedYear: research.foundedYear || '',
      headquarters: research.headquarters || '',
      productsAndServices: Array.isArray(research.productsAndServices) ? research.productsAndServices : [],
      technologiesUsed: Array.isArray(research.technologiesUsed) ? research.technologiesUsed : [],
      businessModel: research.businessModel || '',
      recentDevelopments: Array.isArray(research.recentDevelopments) ? research.recentDevelopments : [],
      careersUrl: research.careersUrl || '',
      companyCulture: research.companyCulture || '',
      keyCompetitors: Array.isArray(research.keyCompetitors) ? research.keyCompetitors : [],
    },
    sources: safeSources,
    interviewQuestions: {
      technical: Array.isArray(raw.interviewQuestions?.technical) ? raw.interviewQuestions.technical : [],
      behavioral: Array.isArray(raw.interviewQuestions?.behavioral) ? raw.interviewQuestions.behavioral : [],
      hr: Array.isArray(raw.interviewQuestions?.hr) ? raw.interviewQuestions.hr : [],
      roleSpecific: Array.isArray(raw.interviewQuestions?.roleSpecific) ? raw.interviewQuestions.roleSpecific : [],
      reverseQuestionsToAskInterviewer: Array.isArray(raw.interviewQuestions?.reverseQuestionsToAskInterviewer)
        ? raw.interviewQuestions.reverseQuestionsToAskInterviewer
        : [],
    },
    preparationChecklist: checklist,
  };
};
