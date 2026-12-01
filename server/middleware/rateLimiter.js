/**
 * In-Memory Sliding Window Rate Limiter
 * Restricts excessive requests per IP within a sliding timeframe.
 */
class RateLimiter {
  constructor(windowMs = 60 * 1000, maxRequests = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.hits = new Map();

    // Periodically sweep expired entries every 2 minutes
    this.interval = setInterval(() => {
      const now = Date.now();
      for (const [ip, timestamps] of this.hits.entries()) {
        const valid = timestamps.filter((t) => now - t < this.windowMs);
        if (valid.length === 0) {
          this.hits.delete(ip);
        } else {
          this.hits.set(ip, valid);
        }
      }
    }, 2 * 60 * 1000);

    // Ensure timer doesn't keep Node process alive
    if (this.interval.unref) {
      this.interval.unref();
    }
  }

  middleware() {
    return (req, res, next) => {
      // Skip rate limiting during automated test suites
      if (process.env.NODE_ENV === 'test') {
        return next();
      }

      const clientIp =
        req.ip ||
        req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        '127.0.0.1';

      const now = Date.now();
      const userHits = this.hits.get(clientIp) || [];
      const recentHits = userHits.filter((t) => now - t < this.windowMs);

      if (recentHits.length >= this.maxRequests) {
        return res.status(429).json({
          success: false,
          message: 'Too many requests. Please slow down and try again shortly.',
        });
      }

      recentHits.push(now);
      this.hits.set(clientIp, recentHits);

      res.setHeader('X-RateLimit-Limit', this.maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, this.maxRequests - recentHits.length));

      next();
    };
  }
}

export const apiRateLimiter = new RateLimiter(60 * 1000, 200).middleware();
export const authRateLimiter = new RateLimiter(60 * 1000, 30).middleware();
export const adminAuthRateLimiter = new RateLimiter(15 * 60 * 1000, 20).middleware();
