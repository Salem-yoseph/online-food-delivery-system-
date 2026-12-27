import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createAuthMiddleware } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './routes/auth.js';
import { createRestaurantsRouter } from './routes/restaurants.js';
import { createOrdersRouter } from './routes/orders.js';

/**
 * Build configured Express application without binding to a port,
 * enabling clean integration and end-to-end testing.
 * @param {{ db: import('better-sqlite3').Database, config: ReturnType<import('./config/env.js').getConfig> }} deps
 */
export function createApp({ db, config }) {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  const requireAuth = createAuthMiddleware(config.jwtSecret, db);

  app.get('/api/health', (_req, res) => {
    const dbCheck = db.prepare('SELECT 1 AS ok').get();
    res.json({
      status: 'ok',
      service: 'quickbite-api',
      database: dbCheck?.ok === 1 ? 'connected' : 'error',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter({
    db,
    jwtSecret: config.jwtSecret,
    jwtExpiresIn: config.jwtExpiresIn,
    requireAuth,
  }));

  app.use('/api/restaurants', createRestaurantsRouter({ db }));
  app.use('/api/orders', createOrdersRouter({ db, requireAuth }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
