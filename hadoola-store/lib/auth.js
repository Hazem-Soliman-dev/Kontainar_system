import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

// JWT secret key from environment
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET || 'hadoola-store-secret-key-change-in-production';
  return new TextEncoder().encode(secret);
};

// Token expiration time (7 days)
const TOKEN_EXPIRATION = '7d';

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Compare a plain text password with a hashed password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {Promise<boolean>} - True if passwords match
 */
export async function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

/**
 * Sign a JWT token with user payload
 * @param {object} payload - User data to encode in token
 * @returns {Promise<string>} - Signed JWT token
 */
export async function signToken(payload) {
  const jwt = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRATION)
    .sign(getJwtSecret());
  
  return jwt;
}

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Promise<object|null>} - Decoded payload or null if invalid
 */
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}

/**
 * Extract bearer token from Authorization header
 * @param {Request} request - Next.js request object
 * @returns {string|null} - Token or null
 */
export function extractToken(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

/**
 * Get authenticated user from request
 * @param {Request} request - Next.js request object
 * @returns {Promise<object|null>} - User data or null if not authenticated
 */
export async function getAuthUser(request) {
  const token = extractToken(request);
  if (!token) {
    return null;
  }
  
  const payload = await verifyToken(token);
  if (!payload || !payload.userId) {
    return null;
  }
  
  // Import dynamically to avoid circular dependency
  const { query } = await import('./db.js');
  
  const users = await query(`
    SELECT id, name, email, created_at, updated_at
    FROM users
    WHERE id = ?
  `, [payload.userId]);
  
  return users[0] || null;
}

/**
 * Require authentication middleware helper
 * Returns user if authenticated, or error response if not
 * @param {Request} request - Next.js request object
 * @returns {Promise<{user: object}|{error: Response}>}
 */
export async function requireAuth(request) {
  const user = await getAuthUser(request);
  
  if (!user) {
    const { errorResponse } = await import('./api-response.js');
    return {
      error: errorResponse('You must be logged in to perform this action.', 401)
    };
  }
  
  return { user };
}

export default {
  hashPassword,
  comparePassword,
  signToken,
  verifyToken,
  extractToken,
  getAuthUser,
  requireAuth
};
