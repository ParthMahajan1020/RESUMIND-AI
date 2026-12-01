import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import SystemEvent from '../models/SystemEvent.js';

/**
 * Record a sanitized system event (never stores stack traces or secrets)
 */
export const logSystemEvent = async ({
  service,
  severity = 'info',
  eventType,
  message,
  latencyMs = null,
  statusCode = null,
  metadata = {}
}) => {
  try {
    const safeMessage = String(message || '')
      .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
      .replace(/xkeysib-[0-9A-Za-z\-_]+/g, '[REDACTED_KEY]')
      .slice(0, 500);

    return await SystemEvent.create({
      service,
      severity,
      eventType,
      message: safeMessage,
      latencyMs,
      statusCode,
      metadata
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[SYSTEM EVENT LOG ERROR]', err.message);
    }
    return null;
  }
};

/**
 * Perform actual live service health checks (never reports healthy just from config presence)
 */
export const runLiveSystemHealthChecks = async () => {
  const checks = {};

  // 1. Backend API
  checks.api = {
    status: 'healthy',
    uptimeSeconds: Math.round(process.uptime()),
    memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    heapUsedMb: Math.round(process.memoryUsage().heapUsed / (1024 * 1024)),
    nodeVersion: process.version
  };

  // 2. MongoDB live ping
  const dbStart = Date.now();
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      await mongoose.connection.db.admin().ping();
      checks.mongodb = {
        status: 'healthy',
        readyState: mongoose.connection.readyState,
        latencyMs: Date.now() - dbStart,
        host: mongoose.connection.host || 'connected'
      };
    } else {
      checks.mongodb = {
        status: 'degraded',
        readyState: mongoose.connection.readyState,
        latencyMs: null,
        message: 'Database connection is not active'
      };
    }
  } catch (err) {
    checks.mongodb = {
      status: 'unhealthy',
      readyState: mongoose.connection.readyState,
      latencyMs: Date.now() - dbStart,
      message: err.message
    };
  }

  // 3. Gemini AI Provider (actual recent telemetry + configuration check)
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  if (!hasGeminiKey) {
    checks.gemini = {
      status: 'unconfigured',
      model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
      message: 'GEMINI_API_KEY is not configured'
    };
  } else {
    // Check recent AI error rate in last 1 hour from SystemEvent/AIUsageLog
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentGeminiError = await SystemEvent.findOne({
      service: 'gemini',
      severity: { $in: ['error', 'critical'] },
      createdAt: { $gte: oneHourAgo }
    }).sort({ createdAt: -1 });

    checks.gemini = {
      status: recentGeminiError ? 'degraded' : 'configured',
      model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
      lastErrorAt: recentGeminiError ? recentGeminiError.createdAt : null,
      message: recentGeminiError
        ? 'Recent Gemini API errors detected in the last hour'
        : 'API key configured; no errors recorded in the last hour'
    };
  }

  // 4. Brevo Email Service
  const hasBrevoKey = Boolean(process.env.BREVO_API_KEY);
  const isBrevoMock = process.env.BREVO_MOCK === 'true';
  if (!hasBrevoKey && !isBrevoMock) {
    checks.brevo = {
      status: 'unconfigured',
      mode: 'disabled',
      message: 'BREVO_API_KEY is not configured'
    };
  } else {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentBrevoError = await SystemEvent.findOne({
      service: 'brevo',
      severity: { $in: ['error', 'critical'] },
      createdAt: { $gte: oneHourAgo }
    }).sort({ createdAt: -1 });

    checks.brevo = {
      status: recentBrevoError ? 'degraded' : isBrevoMock ? 'mock' : 'configured',
      mode: isBrevoMock ? 'mock' : 'live',
      lastErrorAt: recentBrevoError ? recentBrevoError.createdAt : null,
      message: recentBrevoError
        ? 'Recent Brevo delivery error detected'
        : isBrevoMock
          ? 'Brevo running in explicit mock mode'
          : 'Brevo transactional client configured'
    };
  }

  // 5. Upload & Storage Check
  try {
    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    const exists = fs.existsSync(uploadsDir);
    let fileCount = 0;
    let totalBytes = 0;
    if (exists) {
      const files = fs.readdirSync(uploadsDir);
      fileCount = files.length;
      for (const f of files.slice(0, 500)) {
        try {
          const stat = fs.statSync(path.join(uploadsDir, f));
          if (stat.isFile()) totalBytes += stat.size;
        } catch {
          // ignore single file stat failure
        }
      }
    }
    checks.storage = {
      status: 'healthy',
      uploadsDirectoryExists: exists,
      localFileCount: fileCount,
      localSizeMb: Number((totalBytes / (1024 * 1024)).toFixed(2))
    };
  } catch (err) {
    checks.storage = {
      status: 'degraded',
      message: err.message
    };
  }

  return checks;
};
