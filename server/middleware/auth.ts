import type { NextFunction, Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { HttpError } from '../app';
import { env } from '../config';

export interface AuthTokenPayload {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin';
}

export interface AuthedRequest extends Request {
  user?: AuthTokenPayload;
}

export const AUTH_COOKIE_NAME = 'luxury_gb_token';

export function signAuthToken(payload: AuthTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  return typeof cookieToken === 'string' && cookieToken.length > 0 ? cookieToken : null;
}

export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
    } catch {
      // Ignore expired or invalid optional tokens
    }
  }
  next();
}

export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    next(new HttpError(401, 'UNAUTHORIZED', 'يُرجى تسجيل الدخول للوصول إلى هذا المورد.'));
    return;
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
    next();
  } catch {
    next(new HttpError(401, 'INVALID_TOKEN', 'انتهت صلاحية الجلسة أو رمز التحقق غير صالح.'));
  }
}

export function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new HttpError(401, 'UNAUTHORIZED', 'يُرجى تسجيل الدخول أولاً.'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new HttpError(403, 'FORBIDDEN', 'هذا الإجراء متاح لإدارة المعرض فقط.'));
    return;
  }
  next();
}
