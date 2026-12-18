import type { DatabaseSync } from 'node:sqlite';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config';
import { createAppointmentsRouter } from './routes/appointments';
import { createAuthRouter } from './routes/auth';
import { createDealershipRouter } from './routes/dealership';
import { createFavoritesRouter } from './routes/favorites';
import { createInquiriesRouter } from './routes/inquiries';
import { createInstallmentsRouter } from './routes/installments';
import { createVehiclesRouter } from './routes/vehicles';

export class HttpError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function createApp(db: DatabaseSync) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.includes(origin) || env.nodeEnv !== 'production') {
          callback(null, true);
        } else {
          callback(new HttpError(403, 'CORS_FORBIDDEN', 'Origin not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  if (!env.isTest) {
    app.use(morgan('dev'));
  }

  // Health & DB connectivity check
  app.get('/api/v1/health', (_req, res) => {
    const vehiclesCount = (
      db.prepare('SELECT COUNT(*) as count FROM vehicles').get() as { count: number }
    ).count;

    res.json({
      ok: true,
      data: {
        service: 'luxury-gb-auto-api',
        status: 'healthy',
        database: 'sqlite-connected',
        vehiclesCount,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Core API routes
  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.isTest ? 1000 : 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      ok: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'تم تجاوز عدد المحاولات المسموح به مؤقتاً، يُرجى المحاولة لاحقاً.',
      },
    },
  });

  app.use('/api/v1/dealership', createDealershipRouter(db));
  app.use('/api/v1/auth', authRateLimiter, createAuthRouter(db));
  app.use('/api/v1/vehicles', createVehiclesRouter(db));
  app.use('/api/v1/installments', createInstallmentsRouter(db));
  app.use('/api/v1/appointments', createAppointmentsRouter(db));
  app.use('/api/v1/inquiries', createInquiriesRouter(db));
  app.use('/api/v1/favorites', createFavoritesRouter(db));

  // 404 handler for unknown API routes
  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'NOT_FOUND', 'نقطة الـ API المطلوبة غير موجودة.'));
  });

  // Central JSON Error Handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.statusCode).json({
        ok: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (!env.isTest) {
      console.error('[API Error]', err);
    }

    res.status(500).json({
      ok: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'حدث خطأ غير متوقع في الخادم.',
      },
    });
  });

  return app;
}
