import jwt from 'jsonwebtoken';

/**
 * Verify JWT Bearer token and attach authenticated user payload to req.user.
 * @param {string} jwtSecret
 * @param {import('better-sqlite3').Database} db
 */
export function createAuthMiddleware(jwtSecret, db) {
  const findUserById = db.prepare(
    'SELECT id, name, email, role, address, phone, created_at FROM users WHERE id = ?'
  );

  return function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Empty Bearer token.' });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      const user = findUserById.get(payload.sub);
      if (!user) {
        return res.status(401).json({ error: 'Invalid or expired authentication session.' });
      }
      req.user = user;
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }
  };
}
