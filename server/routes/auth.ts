import type { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../app';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  type AuthedRequest,
} from '../middleware/auth';

const EGYPT_PHONE_REGEX = /^(\+?20)?0?1[0125]\d{8}$/;

const registerSchema = z.object({
  fullName: z.string().trim().min(3, 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).'),
  email: z.string().trim().toLowerCase().email('يُرجى إدخال بريد إلكتروني صحيح.'),
  phone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    }),
  password: z.string().min(6, 'كلمة المرور يجب أن لا تقل عن 6 أحرف.'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('يُرجى إدخال بريد إلكتروني صحيح.'),
  password: z.string().min(1, 'يُرجى إدخال كلمة المرور.'),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(3, 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).').optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    })
    .optional(),
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'يُرجى إدخال كلمة المرور الحالية.'),
  newPassword: z.string().min(6, 'كلمة المرور الجديدة يجب أن لا تقل عن 6 أحرف.'),
});

interface DbUserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: 'customer' | 'admin';
  created_at: string;
}

function toPublicUser(row: DbUserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
  };
}

export function createAuthRouter(db: DatabaseSync): Router {
  const router = Router();

  // POST /api/v1/auth/register
  router.post('/register', async (req, res, next) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات التسجيل غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const { fullName, email, phone, password } = parsed.data;
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      next(new HttpError(409, 'EMAIL_EXISTS', 'هذا البريد الإلكتروني مسجل مسبقاً.'));
      return;
    }

    const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const passwordHash = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, 'customer', ?)
    `).run(id, fullName, email, phone, passwordHash, createdAt);

    const user = { id, fullName, email, phone, role: 'customer' as const, createdAt };
    const token = signAuthToken({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
    });

    setAuthCookie(res, token);
    res.status(201).json({ ok: true, data: { user, token } });
  });

  // POST /api/v1/auth/login
  router.post('/login', async (req, res, next) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات الدخول غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const { email, password } = parsed.data;
    const row = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as DbUserRow | undefined;

    if (!row || !(await bcrypt.compare(password, row.password_hash))) {
      next(new HttpError(401, 'INVALID_CREDENTIALS', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'));
      return;
    }

    const user = toPublicUser(row);
    const token = signAuthToken({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
    });

    setAuthCookie(res, token);
    res.json({ ok: true, data: { user, token } });
  });

  // POST /api/v1/auth/logout
  router.post('/logout', (_req, res) => {
    clearAuthCookie(res);
    res.json({ ok: true, data: { loggedOut: true } });
  });

  // GET /api/v1/auth/me
  router.get('/me', requireAuth, (req: AuthedRequest, res, next) => {
    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.user!.id) as DbUserRow | undefined;

    if (!row) {
      next(new HttpError(404, 'USER_NOT_FOUND', 'المستخدم غير موجود.'));
      return;
    }

    res.json({ ok: true, data: { user: toPublicUser(row) } });
  });

  // PATCH /api/v1/auth/me — Update authenticated user's fullName / phone
  router.patch('/me', requireAuth, (req: AuthedRequest, res, next) => {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات تحديث الملف الشخصي غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.user!.id) as unknown as DbUserRow | undefined;

    if (!row) {
      next(new HttpError(404, 'USER_NOT_FOUND', 'المستخدم غير موجود.'));
      return;
    }

    const nextName = parsed.data.fullName ?? row.full_name;
    const nextPhone = parsed.data.phone ?? row.phone;

    db.prepare('UPDATE users SET full_name = ?, phone = ? WHERE id = ?').run(
      nextName,
      nextPhone,
      row.id
    );

    const updated = {
      ...toPublicUser(row),
      fullName: nextName,
      phone: nextPhone,
    };

    const token = signAuthToken({
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      phone: updated.phone,
      role: updated.role,
    });
    setAuthCookie(res, token);

    res.json({ ok: true, data: { user: updated, token } });
  });

  // PATCH /api/v1/auth/password — Change password after verifying current password
  router.patch('/password', requireAuth, async (req: AuthedRequest, res, next) => {
    const parsed = updatePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات تغيير كلمة المرور غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.user!.id) as unknown as DbUserRow | undefined;

    if (!row) {
      next(new HttpError(404, 'USER_NOT_FOUND', 'المستخدم غير موجود.'));
      return;
    }

    const valid = await bcrypt.compare(parsed.data.currentPassword, row.password_hash);
    if (!valid) {
      next(new HttpError(401, 'INVALID_PASSWORD', 'كلمة المرور الحالية غير صحيحة.'));
      return;
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, row.id);

    res.json({ ok: true, data: { passwordUpdated: true } });
  });

  return router;
}
