import UserActivity from '../models/UserActivity.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'otp',
  'otpHash',
  'emailVerificationOtpHash',
  'passwordResetOtpHash',
  'passwordResetTokenHash',
  'token',
  'refreshToken',
  'apiKey',
  'secret',
  'rawText',
  'extractedText',
  'resumeText',
  'transcript',
  'answers',
  'answer',
  'userAnswer',
  'content',
  'coverLetterText'
]);

/**
 * Recursively redact sensitive keys from activity metadata
 */
export const sanitizeActivityMetadata = (input, depth = 0) => {
  if (input === null || input === undefined) return input;
  if (depth > 3) return '[Truncated]';
  if (typeof input === 'string') {
    return input.length > 200 ? `${input.slice(0, 200)}...` : input;
  }
  if (typeof input !== 'object') return input;
  if (Array.isArray(input)) {
    return input.slice(0, 15).map((item) => sanitizeActivityMetadata(item, depth + 1));
  }

  const sanitized = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEYS.has(key) || /password|otp|token|secret|apikey|rawtext|extractedtext/i.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitizeActivityMetadata(value, depth + 1);
    }
  }
  return sanitized;
};

/**
 * Safely log a user activity event without interrupting user-facing requests
 */
export const logUserActivity = async ({
  userId,
  eventType,
  category,
  resourceType = '',
  resourceId = null,
  outcome = 'success',
  metadata = {}
}) => {
  try {
    if (!userId || !eventType || !category) return null;

    const safeMetadata = sanitizeActivityMetadata(metadata);

    return await UserActivity.create({
      user: userId,
      eventType,
      category,
      resourceType,
      resourceId,
      outcome,
      metadata: safeMetadata
    });
  } catch (err) {
    // Never break user workflows if telemetry logging fails
    if (process.env.NODE_ENV !== 'test') {
      console.error('[ACTIVITY LOG ERROR]', err.message);
    }
    return null;
  }
};
