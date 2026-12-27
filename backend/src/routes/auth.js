import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validateEmail, validateNonEmptyString } from '../utils/validators.js';

/**
 * Auth routes: register, login, and authenticated profile (/me).
 * @param {{ db: import('better-sqlite3').Database, jwtSecret: string, jwtExpiresIn: string, requireAuth: Function }} deps
 */
export function createAuthRouter({ db, jwtSecret, jwtExpiresIn, requireAuth }) {
  const router = express.Router();

  const findUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
  const findUserPublicById = db.prepare(
    'SELECT id, name, email, role, address, phone, created_at FROM users WHERE id = ?'
  );
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, address, phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  function signToken(user) {
    return jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );
  }

  router.post('/register', async (req, res, next) => {
    try {
      const { name, email, password, address = '', phone = '' } = req.body ?? {};

      if (!validateNonEmptyString(name, 2, 100)) {
        return res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
      }
      if (!validateEmail(email)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }
      if (typeof address !== 'string' || address.length > 300) {
        return res.status(400).json({ error: 'Address is invalid.' });
      }
      if (typeof phone !== 'string' || phone.length > 40) {
        return res.status(400).json({ error: 'Phone number is invalid.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existing = findUserByEmail.get(normalizedEmail);
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const result = insertUser.run(
        name.trim(),
        normalizedEmail,
        passwordHash,
        'customer',
        address.trim(),
        phone.trim()
      );

      const user = findUserPublicById.get(result.lastInsertRowid);
      const token = signToken(user);

      return res.status(201).json({
        token,
        user,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const { email, password } = req.body ?? {};

      if (!validateEmail(email) || typeof password !== 'string' || password.length === 0) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const userRecord = findUserByEmail.get(normalizedEmail);
      if (!userRecord) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const passwordMatch = await bcrypt.compare(password, userRecord.password_hash);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const user = findUserPublicById.get(userRecord.id);
      const token = signToken(user);

      return res.json({
        token,
        user,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/me', requireAuth, (req, res) => {
    return res.json({ user: req.user });
  });

  return router;
}
