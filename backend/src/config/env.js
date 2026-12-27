import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(backendRoot, '..');

dotenv.config({ path: path.join(repoRoot, '.env') });
dotenv.config({ path: path.join(backendRoot, '.env'), override: true });

export function getConfig() {
  const port = Number.parseInt(process.env.PORT || '5000', 10);
  const jwtSecret = process.env.JWT_SECRET || 'quickbite-dev-jwt-secret-change-in-production';
  const dbPath = process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(backendRoot, 'data', 'quickbite.sqlite');
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  const nodeEnv = process.env.NODE_ENV || 'development';

  return {
    port: Number.isNaN(port) ? 5000 : port,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    dbPath,
    corsOrigin,
    nodeEnv,
  };
}
