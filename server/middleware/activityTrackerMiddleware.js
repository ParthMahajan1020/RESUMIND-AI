import { logUserActivity } from '../services/activityService.js';

const ROUTE_ACTIVITY_RULES = [
  {
    method: 'POST',
    pattern: /^\/api\/analys(is|es)\/?/i,
    eventType: 'RESUME_ANALYSIS_GENERATED',
    category: 'ai',
    resourceType: 'ResumeAnalysis'
  },
  {
    method: 'POST',
    pattern: /^\/api\/job-match(es)?\/?/i,
    eventType: 'JOB_MATCH_GENERATED',
    category: 'ai',
    resourceType: 'JobMatch'
  },
  {
    method: 'POST',
    pattern: /^\/api\/skill-assessment(s)?\/[^/]+\/(submit|complete)/i,
    eventType: 'SKILL_ASSESSMENT_COMPLETED',
    category: 'career',
    resourceType: 'SkillAssessment'
  },
  {
    method: 'POST',
    pattern: /^\/api\/skill-assessment(s)?\/?/i,
    eventType: 'SKILL_ASSESSMENT_STARTED',
    category: 'career',
    resourceType: 'SkillAssessment'
  },
  {
    method: 'POST',
    pattern: /^\/api\/interview(s)?\/[^/]+\/(complete|finish|end)/i,
    eventType: 'AI_INTERVIEW_COMPLETED',
    category: 'ai',
    resourceType: 'Interview'
  },
  {
    method: 'POST',
    pattern: /^\/api\/interview(s)?\/(start|create)?/i,
    eventType: 'AI_INTERVIEW_STARTED',
    category: 'ai',
    resourceType: 'Interview'
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/career-roadmap(s)?\/.*milestone/i,
    eventType: 'ROADMAP_MILESTONE_COMPLETED',
    category: 'career',
    resourceType: 'CareerRoadmap'
  },
  {
    method: 'PUT',
    pattern: /^\/api\/career-roadmap(s)?\/.*milestone/i,
    eventType: 'ROADMAP_MILESTONE_COMPLETED',
    category: 'career',
    resourceType: 'CareerRoadmap'
  },
  {
    method: 'POST',
    pattern: /^\/api\/career-roadmap(s)?\/?/i,
    eventType: 'CAREER_ROADMAP_GENERATED',
    category: 'career',
    resourceType: 'CareerRoadmap'
  },
  {
    method: 'POST',
    pattern: /^\/api\/resume-studio\/?/i,
    eventType: 'RESUME_VERSION_CREATED',
    category: 'resume',
    resourceType: 'ResumeVersion'
  },
  {
    method: 'POST',
    pattern: /^\/api\/saved-job(s)?\/?/i,
    eventType: 'JOB_SAVED',
    category: 'jobs',
    resourceType: 'SavedJob'
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/application(s)?\/[^/]+/i,
    eventType: 'APPLICATION_STATUS_CHANGED',
    category: 'application',
    resourceType: 'JobApplication'
  },
  {
    method: 'PUT',
    pattern: /^\/api\/application(s)?\/[^/]+/i,
    eventType: 'APPLICATION_STATUS_CHANGED',
    category: 'application',
    resourceType: 'JobApplication'
  },
  {
    method: 'POST',
    pattern: /^\/api\/application(s)?\/?/i,
    eventType: 'APPLICATION_CREATED',
    category: 'application',
    resourceType: 'JobApplication'
  },
  {
    method: 'POST',
    pattern: /^\/api\/recruiter-review(s)?\/?/i,
    eventType: 'RECRUITER_REVIEW_GENERATED',
    category: 'ai',
    resourceType: 'RecruiterReview'
  },
  {
    method: 'POST',
    pattern: /^\/api\/company-intelligence\/?/i,
    eventType: 'COMPANY_RESEARCH_GENERATED',
    category: 'ai',
    resourceType: 'CompanyResearch'
  },
  {
    method: 'POST',
    pattern: /^\/api\/application-(assistant|documents)\/?/i,
    eventType: 'APPLICATION_DOCUMENT_GENERATED',
    category: 'application',
    resourceType: 'ApplicationDocument'
  }
];

/**
 * Attach response-finish listener for authenticated feature routes
 */
export const attachActivityTracker = (req, res) => {
  const path = (req.originalUrl || '').split('?')[0];
  const matchedRule = ROUTE_ACTIVITY_RULES.find(
    (rule) => rule.method === req.method && rule.pattern.test(path)
  );
  if (!matchedRule) return;

  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 400 && req.user?._id) {
      logUserActivity({
        userId: req.user._id,
        eventType: matchedRule.eventType,
        category: matchedRule.category,
        resourceType: matchedRule.resourceType,
        outcome: 'success',
        metadata: {
          method: req.method,
          endpoint: path,
          statusCode: res.statusCode
        }
      });
    }
  });
};
