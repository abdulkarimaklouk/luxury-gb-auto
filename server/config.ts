import 'dotenv/config';
import path from 'node:path';

const rawCors =
  process.env.CORS_ORIGIN ??
  'http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:4173,http://localhost:4173';

const isVercel = Boolean(process.env.VERCEL);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isTest: process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST),
  isVercel,
  port: Number(process.env.PORT ?? 4000),
  corsOrigins: rawCors
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET ?? 'luxury-gb-auto-dev-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : isVercel
    ? '/tmp/luxury-gb-auto.sqlite'
    : path.resolve(process.cwd(), 'server', 'data', 'luxury-gb-auto.sqlite'),
  adminEmail: (process.env.ADMIN_EMAIL ?? 'admin@luxurygbauto.eg').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@123456',
} as const;
