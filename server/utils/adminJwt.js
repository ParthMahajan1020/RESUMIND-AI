import jwt from 'jsonwebtoken';

export const ADMIN_COOKIE_NAME = 'resumind_admin_token';

const getAdminSecret = () => {
  const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('ADMIN_JWT_SECRET or JWT_SECRET must be configured in environment variables');
  }
  return secret;
};

export const getAdminCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  };
};

/**
 * Generate a scoped Administrator JWT token
 * Uses strict audience, issuer, and type claims so normal user tokens can never verify as admin.
 */
export const generateAdminToken = (adminId, role, tokenVersion = 0, expiresInHours = 12) => {
  return jwt.sign(
    {
      id: adminId,
      role,
      type: 'admin',
      mfaVerified: true,
      tokenVersion: typeof tokenVersion === 'number' ? tokenVersion : 0
    },
    getAdminSecret(),
    {
      expiresIn: `${expiresInHours}h`,
      audience: 'resumind-admin',
      issuer: 'resumind-ai'
    }
  );
};

export const verifyAdminToken = (token) => {
  return jwt.verify(token, getAdminSecret(), {
    audience: 'resumind-admin',
    issuer: 'resumind-ai'
  });
};

export const setAdminAuthCookie = (res, token, expiresInHours = 12) => {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    ...getAdminCookieOptions(),
    maxAge: expiresInHours * 60 * 60 * 1000
  });
};

export const clearAdminAuthCookie = (res) => {
  res.cookie(ADMIN_COOKIE_NAME, '', {
    ...getAdminCookieOptions(),
    expires: new Date(0)
  });
};
