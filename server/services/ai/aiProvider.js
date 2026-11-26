import { GoogleGenAI } from '@google/genai';

const withTimeout = (promise, ms = 12000) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Request timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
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
      'gemini-3.8-flash',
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

  /**
   * Generates structured JSON from Gemini with fallback support
   * @param {string} prompt - User prompt
   * @param {string} systemInstruction - Guiding prompt instructions
   * @returns {Promise<Object>} Parsed JSON object
   */
  async generateJSON(prompt, systemInstruction = '') {
    const ai = this.getClient();
    const modelsToTry = Array.from(new Set(this.fallbackModels));

    let lastError = null;

    for (const model of modelsToTry) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              ...(systemInstruction ? { systemInstruction } : {}),
            },
          }),
          15000
        );

        const responseText = response.text;
        if (!responseText) {
          throw new Error('Gemini API returned an empty response.');
        }

        // Safe JSON parsing
        try {
          return JSON.parse(responseText);
        } catch {
          const cleaned = responseText
            .replace(/^```json\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();
          return JSON.parse(cleaned);
        }
      } catch (err) {
        lastError = err;
        console.warn(`Gemini model ${model} failed (${err.message}). Trying fallback if available...`);
        // If it's a 404, 503, or timeout, continue to next fallback model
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

  /**
   * Generates text from Gemini with fallback support
   * @param {string} prompt
   * @param {string} systemInstruction
   * @returns {Promise<string>}
   */
  async generateText(prompt, systemInstruction = '') {
    const ai = this.getClient();
    const modelsToTry = Array.from(new Set(this.fallbackModels));

    let lastError = null;

    for (const model of modelsToTry) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              ...(systemInstruction ? { systemInstruction } : {}),
            },
          }),
          15000
        );

        return (response.text || '').trim();
      } catch (err) {
        lastError = err;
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

/**
 * Convenience wrapper for structured JSON queries with multi-model fallback
 */
export const executeGeminiWithFallback = async ({ prompt, systemInstruction = '' }) => {
  return aiProvider.generateJSON(prompt, systemInstruction);
};

export default aiProvider;
