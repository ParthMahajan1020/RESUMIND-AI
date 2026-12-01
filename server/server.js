import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import jobMatchRoutes from './routes/jobMatchRoutes.js';
import resumeStudioRoutes from './routes/resumeStudioRoutes.js';
import skillAssessmentRoutes from './routes/skillAssessmentRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import careerRoadmapRoutes from './routes/careerRoadmapRoutes.js';
import careerProgressRoutes from './routes/careerProgressRoutes.js';
import recruiterReviewRoutes from './routes/recruiterReviewRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import savedJobRoutes from './routes/savedJobRoutes.js';
import applicationAssistantRoutes from './routes/applicationAssistantRoutes.js';
import jobApplicationRoutes from './routes/jobApplicationRoutes.js';
import companyIntelligenceRoutes from './routes/companyIntelligenceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { securityHeaders } from './middleware/securityMiddleware.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';

// Load environment variables reliably regardless of CWD
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parsing middleware
app.use(cookieParser());

// Security and rate limiting middleware
app.use(securityHeaders);
app.use(apiRateLimiter);

// CORS configuration with credentials support
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, Postman, automated tests)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('CORS policy: Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Primary Health check endpoint (GET /)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RESUMIND AI API is running.'
  });
});

// Secondary Health check endpoint (GET /api/health)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RESUMIND AI Backend API is running',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    memoryUsage: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Authentication routes (Base URL: /api/auth)
app.use('/api/auth', authRoutes);

// Resume routes (Supports both /api/resume and /api/resumes)
app.use('/api/resume', resumeRoutes);
app.use('/api/resumes', resumeRoutes);

// Analysis routes (Supports both /api/analysis and /api/analyses)
app.use('/api/analysis', analysisRoutes);
app.use('/api/analyses', analysisRoutes);

// Job Match routes (Supports both /api/job-match and /api/job-matches)
app.use('/api/job-match', jobMatchRoutes);
app.use('/api/job-matches', jobMatchRoutes);

// Resume Studio routes
app.use('/api/resume-studio', resumeStudioRoutes);

// Skill Assessment routes (Supports both /api/skill-assessments and /api/skill-assessment)
app.use('/api/skill-assessments', skillAssessmentRoutes);
app.use('/api/skill-assessment', skillAssessmentRoutes);

// AI Interview routes (Supports both /api/interviews and /api/interview)
app.use('/api/interviews', interviewRoutes);
app.use('/api/interview', interviewRoutes);

// Career Roadmap routes (Supports both /api/career-roadmaps and /api/career-roadmap)
app.use('/api/career-roadmaps', careerRoadmapRoutes);
app.use('/api/career-roadmap', careerRoadmapRoutes);

// Career Progress routes
app.use('/api/career-progress', careerProgressRoutes);

// Phase 4: Recruiter Intelligence routes
app.use('/api/recruiter-reviews', recruiterReviewRoutes);
app.use('/api/recruiter-review', recruiterReviewRoutes);

// Phase 4: Job Discovery routes
app.use('/api/jobs', jobRoutes);
app.use('/api/job', jobRoutes);
app.use('/api/saved-jobs', savedJobRoutes);
app.use('/api/saved-job', savedJobRoutes);

// Phase 4: Application Assistant routes
app.use('/api/application-assistant', applicationAssistantRoutes);
app.use('/api/application-documents', applicationAssistantRoutes);

// Phase 4: Job Application Tracker routes
app.use('/api/applications', jobApplicationRoutes);
app.use('/api/application', jobApplicationRoutes);

// Phase 4: Company & Interview Intelligence routes
app.use('/api/company-intelligence', companyIntelligenceRoutes);

// Phase 5: Notification Center routes
app.use('/api/notifications', notificationRoutes);
app.use('/api/notification', notificationRoutes);

// Admin Control Center routes (Isolated Admin Auth + RBAC)
app.use('/api/admin', adminRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server only after MongoDB connects successfully (when not in test mode)
if (process.env.NODE_ENV !== 'test') {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

export default app;
