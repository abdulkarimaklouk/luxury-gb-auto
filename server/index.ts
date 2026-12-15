import { createApp } from './app';
import { env } from './config';
import { createDatabase, seedDatabase } from './db';

const db = createDatabase(env.dbPath);
const seedResult = seedDatabase(db);

if (seedResult.seededVehicles > 0) {
  console.log(`[DB] Seeded ${seedResult.seededVehicles} vehicles into SQLite.`);
}

const app = createApp(db);

const server = app.listen(env.port, '127.0.0.1', () => {
  console.log(`[Luxury GB Auto API] Running at http://127.0.0.1:${env.port}/api/v1/health`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
