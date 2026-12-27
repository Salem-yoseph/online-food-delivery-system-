import { getConfig } from './config/env.js';
import { createDatabase } from './db/database.js';
import { createApp } from './app.js';

const config = getConfig();
const db = createDatabase(config.dbPath);
const app = createApp({ db, config });

const server = app.listen(config.port, () => {
  console.log(`QuickBite API listening on http://localhost:${config.port}`);
});

function shutdown(signal) {
  console.log(`\nReceived ${signal}, shutting down QuickBite API...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
