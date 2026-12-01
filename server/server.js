import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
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

// Trust reverse proxy (Render / Vercel / Nginx) for accurate req.ip & secure cookies
app.set('trust proxy', 1);

// Body parsing middleware
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Cookie parsing middleware
app.use(cookieParser());

// Security and rate limiting middleware
app.use(securityHeaders);
app.use(apiRateLimiter);

// CORS configuration with credentials support (supports comma-separated CLIENT_URL / CORS_ORIGINS)
const configuredOrigins = [
  ...(process.env.CLIENT_URL || '').split(','),
  ...(process.env.CORS_ORIGINS || '').split(',')
]
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...configuredOrigins,
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:5173', 'http://localhost:3000']
      : [])
  ])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server health checks, curl, automated tests)
      if (!origin) {
        return callback(null, true);
      }
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Primary Root endpoint (GET /)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RESUMIND AI API is running.'
  });
});

// Render & Production Health Check endpoint (GET /health & GET /api/health)
const buildHealthHandler = async (req, res) => {
  const dbReadyState = mongoose.connection.readyState;
  let dbConnected = dbReadyState === 1;

  if (dbConnected && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
    } catch {
      dbConnected = false;
    }
  }

  const statusCode = dbConnected ? 200 : 503;
  res.status(statusCode).json({
    success: dbConnected,
    status: dbConnected ? 'healthy' : 'degraded',
    message: dbConnected
      ? 'RESUMIND AI Backend API is running'
      : 'Database connection unavailable',
    database: {
      connected: dbConnected,
      readyState: dbReadyState
    },
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    memoryUsage: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
};

app.get('/health', buildHealthHandler);
app.get('/api/health', buildHealthHandler);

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
const HOST = process.env.HOST || '0.0.0.0';

// Start server only after MongoDB connects successfully (when not in test mode)
if (process.env.NODE_ENV !== 'test') {
  try {
    await connectDB();
    const server = app.listen(PORT, HOST, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`);
    });

    const gracefulShutdown = async (signal) => {
      console.log(`[SHUTDOWN] Received ${signal}. Closing HTTP server and MongoDB connection...`);
      server.close(async () => {
        try {
          await mongoose.connection.close(false);
          console.log('[SHUTDOWN] Clean exit complete.');
          process.exit(0);
        } catch (err) {
          console.error('[SHUTDOWN ERROR]', err.message);
          process.exit(1);
        }
      });

      setTimeout(() => {
        console.error('[SHUTDOWN] Forced exit after timeout.');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

export default app;
