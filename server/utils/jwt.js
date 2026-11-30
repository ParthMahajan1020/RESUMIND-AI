import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'resumind_token';

/**
 * Common cookie options ensuring consistency between set and clear operations
 */
export const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  };
};

/**
 * Generate a JWT token for a user with optional tokenVersion for session invalidation
 * @param {string} userId - User's MongoDB ID
 * @param {number} [tokenVersion=0] - Active session token version
 * @returns {string} Signed JWT
 */
export const generateToken = (userId, tokenVersion = 0) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  return jwt.sign(
    {
      id: userId,
      tokenVersion: typeof tokenVersion === 'number' ? tokenVersion : 0
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  );
};

/**
 * Set HTTP-only authentication cookie
 * @param {object} res - Express response object
 * @param {string} token - Signed JWT token
 */
export const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
  });
};

/**
 * Clear the authentication cookie with matching options
 * @param {object} res - Express response object
 */
export const clearAuthCookie = (res) => {
  res.cookie(COOKIE_NAME, '', {
    ...getCookieOptions(),
    expires: new Date(0)
  });
};
