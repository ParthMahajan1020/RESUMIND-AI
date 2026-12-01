import { AsyncLocalStorage } from 'node:async_hooks';
import { GoogleGenAI } from '@google/genai';
import AIUsageLog from '../../models/AIUsageLog.js';
import PlatformSetting from '../../models/PlatformSetting.js';
import { logSystemEvent } from '../systemEventService.js';

const aiContextStorage = new AsyncLocalStorage();

export const runWithAIContext = (context, fn) => {
  return aiContextStorage.run(context, fn);
};

export const inferFeatureFromUrl = (url = '') => {
  const lower = url.toLowerCase();
  if (lower.includes('analysis') || lower.includes('analyses')) return 'Resume Analysis';
  if (lower.includes('job-match')) return 'Job Matching';
  if (lower.includes('skill-assessment')) return 'Skill Assessment';
  if (lower.includes('interview')) return 'AI Interview';
  if (lower.includes('career-roadmap')) return 'Career Roadmap';
  if (lower.includes('recruiter-review')) return 'Recruiter Simulator';
  if (lower.includes('resume-studio')) return 'Resume Studio';
  if (lower.includes('application-assistant') || lower.includes('application-document')) {
    return 'Application Assistant';
  }
  if (lower.includes('company-intelligence')) return 'Company Intelligence';
  if (lower.includes('job')) return 'Job Discovery';
  return 'Other';
};

const withTimeout = (promise, ms = 12000) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Request timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
};

const computeEstimatedCost = async (model, promptTokens, candidatesTokens) => {
  if (typeof promptTokens !== 'number' || typeof candidatesTokens !== 'number') {
    return { estimatedCostUsd: null, costType: 'unavailable' };
  }
  try {
    const settings = await PlatformSetting.findOne({ key: 'global' }).lean();
    const pricingList = settings?.aiPricing || [
      { modelPattern: 'gemini-3.1-flash-lite', inputPer1MTokens: 0.075, outputPer1MTokens: 0.30 },
      { modelPattern: 'default', inputPer1MTokens: 0.10, outputPer1MTokens: 0.40 }
    ];
    const matched =
      pricingList.find((p) => model.includes(p.modelPattern)) ||
      pricingList.find((p) => p.modelPattern === 'default') ||
      { inputPer1MTokens: 0.10, outputPer1MTokens: 0.40 };

    const inputCost = (promptTokens / 1_000_000) * matched.inputPer1MTokens;
    const outputCost = (candidatesTokens / 1_000_000) * matched.outputPer1MTokens;
    return {
      estimatedCostUsd: Number((inputCost + outputCost).toFixed(8)),
      costType: 'estimated'
    };
  } catch {
    return { estimatedCostUsd: null, costType: 'unavailable' };
  }
};

const recordAIUsage = async ({ model, status, responseTimeMs, usageMetadata, error }) => {
  try {
    const ctx = aiContextStorage.getStore() || {};
    const promptTokens =
      typeof usageMetadata?.promptTokenCount === 'number' ? usageMetadata.promptTokenCount : null;
    const candidatesTokens =
      typeof usageMetadata?.candidatesTokenCount === 'number'
        ? usageMetadata.candidatesTokenCount
        : null;
    const totalTokens =
      typeof usageMetadata?.totalTokenCount === 'number'
        ? usageMetadata.totalTokenCount
        : promptTokens !== null && candidatesTokens !== null
          ? promptTokens + candidatesTokens
          : null;

    const tokensAvailable = totalTokens !== null;
    const { estimatedCostUsd, costType } = tokensAvailable
      ? await computeEstimatedCost(model, promptTokens, candidatesTokens)
      : { estimatedCostUsd: null, costType: 'unavailable' };

    const isRateLimit =
      error?.status === 429 ||
      error?.message?.includes('429') ||
      /rate.?limit|quota/i.test(error?.message || '');

    const finalStatus = status === 'success' ? 'success' : isRateLimit ? 'rate_limited' : 'failed';

    await AIUsageLog.create({
      user: ctx.userId || null,
      feature: ctx.feature || 'Other',
      model,
      status: finalStatus,
      responseTimeMs: Math.max(0, Math.round(responseTimeMs)),
      promptTokens,
      candidatesTokens,
      totalTokens,
      tokensAvailable,
      estimatedCostUsd,
      costType,
      errorType:
        finalStatus === 'success'
          ? null
          : isRateLimit
            ? 'RATE_LIMIT'
            : error?.message?.includes('timed out')
              ? 'TIMEOUT'
              : 'PROVIDER_ERROR',
      errorMessage: error ? String(error.message || '').slice(0, 300) : ''
    });

    if (finalStatus !== 'success') {
      await logSystemEvent({
        service: 'gemini',
        severity: isRateLimit ? 'warning' : 'error',
        eventType: isRateLimit ? 'AI_RATE_LIMIT' : 'AI_REQUEST_FAILED',
        message: `Gemini ${model} failed for ${ctx.feature || 'Other'}: ${error?.message || 'Unknown error'}`,
        latencyMs: Math.round(responseTimeMs),
        statusCode: isRateLimit ? 429 : 500
      });
    }
  } catch {
    // Never fail user requests due to telemetry
  }
};

/**
 * AI Provider wrapper around Google Gemini API
 */
class AIProvider {
  constructor() {
    this.client = null;
    this.fallbackModels = [
      process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash'
    ];
  }

  getClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY is not configured in server environment. Please set GEMINI_API_KEY in server/.env.'
      );
    }

    if (!this.client) {
      this.client = new GoogleGenAI({ apiKey });
    }
    return this.client;
  }

  getModelName() {
    return process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
  }

  async generateJSON(prompt, systemInstruction = '') {
    const ai = this.getClient();
    const modelsToTry = Array.from(new Set(this.fallbackModels));

    let lastError = null;

    for (const model of modelsToTry) {
      const start = Date.now();
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              ...(systemInstruction ? { systemInstruction } : {})
            }
          }),
          15000
        );

        const responseText = response.text;
        if (!responseText) {
          throw new Error('Gemini API returned an empty response.');
        }

        let parsed;
        try {
          parsed = JSON.parse(responseText);
        } catch {
          const cleaned = responseText
            .replace(/^```json\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
          parsed = JSON.parse(cleaned);
        }

        await recordAIUsage({
          model,
          status: 'success',
          responseTimeMs: Date.now() - start,
          usageMetadata: response.usageMetadata
        });

        return parsed;
      } catch (err) {
        lastError = err;
        await recordAIUsage({
          model,
          status: 'failed',
          responseTimeMs: Date.now() - start,
          error: err
        });
        console.warn(`Gemini model ${model} failed (${err.message}). Trying fallback if available...`);
        if (err.message?.includes('503') || err.message?.includes('404') || err.message?.includes('timed out')) {
          await new Promise((r) => setTimeout(r, 600));
          continue;
        }
        throw err;
      }
    }

    console.error('All Gemini fallback models exhausted:', lastError?.message);
    throw lastError;
  }

  async generateText(prompt, systemInstruction = '') {
    const ai = this.getClient();
    const modelsToTry = Array.from(new Set(this.fallbackModels));

    let lastError = null;

    for (const model of modelsToTry) {
      const start = Date.now();
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              ...(systemInstruction ? { systemInstruction } : {})
            }
          }),
          15000
        );

        await recordAIUsage({
          model,
          status: 'success',
          responseTimeMs: Date.now() - start,
          usageMetadata: response.usageMetadata
        });

        return (response.text || '').trim();
      } catch (err) {
        lastError = err;
        await recordAIUsage({
          model,
          status: 'failed',
          responseTimeMs: Date.now() - start,
          error: err
        });
        console.warn(`Gemini model ${model} text failed (${err.message}). Trying fallback...`);
        if (err.message?.includes('503') || err.message?.includes('404') || err.message?.includes('timed out')) {
          await new Promise((r) => setTimeout(r, 600));
          continue;
        }
        throw err;
      }
    }

    throw lastError;
  }
}

export const aiProvider = new AIProvider();

export const executeGeminiWithFallback = async ({ prompt, systemInstruction = '' }) => {
  return aiProvider.generateJSON(prompt, systemInstruction);
};

export default aiProvider;
