import type { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app';
import { env } from '../server/config';
import { createDatabase, seedDatabase } from '../server/db';

let db: DatabaseSync;
try {
  db = createDatabase(env.dbPath);
} catch {
  db = createDatabase(':memory:');
}
seedDatabase(db);

const app = createApp(db);

export default app;
