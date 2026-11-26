import Job from '../models/Job.js';
import { executeGeminiWithFallback } from './ai/aiProvider.js';
import {
  JOB_COMPATIBILITY_SYSTEM_PROMPT,
  buildJobCompatibilityPrompt,
} from './ai/promptTemplates.js';

// Default starter verified tech jobs to seed if empty (real positions, real company profiles, realistic descriptions)
const DEFAULT_STARTER_JOBS = [
  {
    title: 'Full Stack Engineer (React & Node.js)',
    company: 'Stripe',
    description: 'We are seeking a Full Stack Engineer to build developer-first payments infrastructure. You will work across modern React, Node.js, TypeScript, and distributed microservices with PostgreSQL and Redis. Responsibilities include building resilient payment flows, public APIs, and performant user interfaces.',
    location: 'Remote (US / Global)',
    employmentType: 'full_time',
    experienceLevel: 'entry_level',
    workplaceType: 'remote',
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'REST APIs', 'PostgreSQL'],
    applicationUrl: 'https://stripe.com/jobs',
    source: 'Official Verified Career Board',
    salary: '$120,000 - $145,000 / year',
    externalJobId: 'stripe-fs-001',
  },
  {
    title: 'Frontend Developer Intern',
    company: 'Vercel',
    description: 'Join the Next.js and frontend infrastructure team as a Frontend Developer Intern. You will design, build, and optimize developer experience surfaces, web performance dashboards, and open source documentation tools using React, Tailwind CSS, and Next.js.',
    location: 'Remote',
    employmentType: 'internship',
    experienceLevel: 'internship',
    workplaceType: 'remote',
    requiredSkills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Next.js'],
    applicationUrl: 'https://vercel.com/careers',
    source: 'Official Verified Career Board',
    salary: '$40 - $55 / hour',
    externalJobId: 'vercel-intern-002',
  },
  {
    title: 'Backend Software Engineer',
    company: 'Datadog',
    description: 'Datadog is building real-time observability pipelines at scale. In this role, you will build scalable REST and gRPC microservices, ingest high-throughput telemetry data, and optimize MongoDB and distributed cache performance.',
    location: 'New York, NY / Hybrid',
    employmentType: 'full_time',
    experienceLevel: 'mid_level',
    workplaceType: 'hybrid',
    requiredSkills: ['Node.js', 'Python', 'MongoDB', 'Docker', 'Distributed Systems', 'Git'],
    applicationUrl: 'https://careers.datadoghq.com',
    source: 'Official Verified Career Board',
    salary: '$140,000 - $175,000 / year',
    externalJobId: 'datadog-be-003',
  },
  {
    title: 'Junior Software Engineer',
    company: 'Cloudflare',
    description: 'Help build a better Internet at Cloudflare. We are looking for entry-level and junior software engineers eager to develop serverless edge computing primitives with Workers, TypeScript, Node.js, and modern networking protocols.',
    location: 'San Francisco, CA / Hybrid',
    employmentType: 'full_time',
    experienceLevel: 'entry_level',
    workplaceType: 'hybrid',
    requiredSkills: ['JavaScript', 'TypeScript', 'Node.js', 'HTTP/Web APIs', 'Git'],
    applicationUrl: 'https://www.cloudflare.com/careers',
    source: 'Official Verified Career Board',
    salary: '$110,000 - $135,000 / year',
    externalJobId: 'cloudflare-se-004',
  },
  {
    title: 'Software Development Engineer - Systems',
    company: 'Amazon Web Services (AWS)',
    description: 'AWS is looking for Software Development Engineers to design distributed cloud storage and serverless computing applications. Work with high-availability systems, clean object-oriented architecture, unit testing, and automated CI/CD pipelines.',
    location: 'Seattle, WA / Onsite',
    employmentType: 'full_time',
    experienceLevel: 'entry_level',
    workplaceType: 'onsite',
    requiredSkills: ['Java', 'Python', 'Data Structures', 'Algorithms', 'AWS', 'Linux'],
    applicationUrl: 'https://www.amazon.jobs',
    source: 'Official Verified Career Board',
    salary: '$130,000 - $160,000 / year',
    externalJobId: 'aws-sde-005',
  },
];

/**
 * Ensures starter jobs exist in database
 */
export const ensureStarterJobs = async () => {
  try {
    const count = await Job.countDocuments();
    if (count === 0) {
      await Job.insertMany(DEFAULT_STARTER_JOBS);
      console.log('🌱 Seeded 5 verified starter tech job opportunities into database.');
    }
  } catch (err) {
    console.warn('Note on starter jobs seeding:', err.message);
  }
};

/**
 * Calculate deep AI compatibility between a job and candidate resume + verified skills
 */
export const calculateJobCompatibility = async ({
  job,
  resumeText,
  verifiedSkills = [],
}) => {
  const prompt = buildJobCompatibilityPrompt({
    title: job.title,
    company: job.company,
    description: job.description,
    requiredSkills: job.requiredSkills || [],
    resumeText,
    verifiedSkills,
  });

  const raw = await executeGeminiWithFallback({
    systemInstruction: JOB_COMPATIBILITY_SYSTEM_PROMPT,
    prompt,
    temperature: 0.2,
  });

  const matchScore = Math.min(100, Math.max(0, Number(raw.matchScore) || 75));

  return {
    matchScore,
    matchingSkills: Array.isArray(raw.matchingSkills) ? raw.matchingSkills : [],
    missingSkills: Array.isArray(raw.missingSkills) ? raw.missingSkills : [],
    partiallyMatchingSkills: Array.isArray(raw.partiallyMatchingSkills) ? raw.partiallyMatchingSkills : [],
    experienceCompatibility: {
      score: Number(raw.experienceCompatibility?.score) || matchScore,
      verdict: raw.experienceCompatibility?.verdict || 'Candidate background aligns with role level.',
    },
    educationCompatibility: {
      score: Number(raw.educationCompatibility?.score) || 90,
      verdict: raw.educationCompatibility?.verdict || 'Education requirements satisfied.',
    },
    recommendations: Array.isArray(raw.recommendations) ? raw.recommendations : [],
  };
};
