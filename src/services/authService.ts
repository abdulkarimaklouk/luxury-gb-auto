import type { LoginInput, RegisterInput, SimulatedUser } from '../types/auth';
import { ApiError, ApiNetworkError, apiRequest, setStoredAuthToken } from './apiClient';
import { isValidEgyptianPhone } from './appointmentService';

/**
 * FRONTEND-ONLY SIMULATED AUTHENTICATION SERVICE
 * ----------------------------------------------
 * Notice: This module stores simulated accounts and sessions in browser localStorage
 * for demonstration purposes only. It is NOT production-grade security and does NOT
 * replace server-side authentication or password hashing.
 */

const USERS_KEY = 'luxury_gb_users_v1';
const SESSION_KEY = 'luxury_gb_session_v1';

interface StoredSimulatedAccount extends SimulatedUser {
  password: string;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function readAccounts(): StoredSimulatedAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredSimulatedAccount[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
}

function toPublicUser(account: StoredSimulatedAccount): SimulatedUser {
  const { password: _omitted, ...user } = account;
  return user;
}

function writeSession(user: SimulatedUser | null) {
  if (typeof window === 'undefined') return;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function getCurrentSimulatedUser(): SimulatedUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SimulatedUser;
  } catch {
    return null;
  }
}

export function registerSimulatedUser(input: RegisterInput): {
  user?: SimulatedUser;
  error?: string;
} {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const password = input.password;

  if (fullName.length < 3) {
    return { error: 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).' };
  }
  if (!isValidEmail(email)) {
    return { error: 'يُرجى إدخال بريد إلكتروني صحيح.' };
  }
  if (!isValidEgyptianPhone(phone)) {
    return { error: 'يُرجى إدخال رقم هاتف مصري صحيح.' };
  }
  if (password.length < 6) {
    return { error: 'كلمة المرور يجب أن لا تقل عن 6 أحرف.' };
  }

  const accounts = readAccounts();
  if (accounts.some((acc) => acc.email.toLowerCase() === email)) {
    return { error: 'هذا البريد الإلكتروني مسجل مسبقاً.' };
  }

  const created: StoredSimulatedAccount = {
    id: `usr_${Date.now()}`,
    fullName,
    email,
    phone,
    password,
    createdAt: new Date().toISOString(),
    isSimulated: true,
  };

  saveAccounts([created, ...accounts]);
  const publicUser = toPublicUser(created);
  writeSession(publicUser);
  return { user: publicUser };
}

export function loginSimulatedUser(input: LoginInput): {
  user?: SimulatedUser;
  error?: string;
} {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!isValidEmail(email)) {
    return { error: 'يُرجى إدخال بريد إلكتروني صحيح.' };
  }
  if (!password) {
    return { error: 'يُرجى إدخال كلمة المرور.' };
  }

  const accounts = readAccounts();
  const matched = accounts.find(
    (acc) => acc.email.toLowerCase() === email && acc.password === password
  );

  if (!matched) {
    return { error: 'بيانات الدخول غير صحيحة أو الحساب غير مسجل على هذا المتصفح.' };
  }

  const publicUser = toPublicUser(matched);
  writeSession(publicUser);
  return { user: publicUser };
}

export function logoutSimulatedUser() {
  writeSession(null);
  setStoredAuthToken(null);
}

/**
 * Real Express.js JWT authentication helpers (with graceful local fallback if API is offline).
 */
export async function registerUserWithApi(input: RegisterInput): Promise<{
  user?: SimulatedUser;
  error?: string;
}> {
  try {
    const res = await apiRequest<{ user: SimulatedUser; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    const user: SimulatedUser = { ...res.user, isSimulated: false };
    setStoredAuthToken(res.token);
    writeSession(user);
    return { user };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    if (err instanceof ApiNetworkError) {
      return registerSimulatedUser(input);
    }
    return { error: 'تعذر إنشاء الحساب حالياً.' };
  }
}

export async function loginUserWithApi(input: LoginInput): Promise<{
  user?: SimulatedUser;
  error?: string;
}> {
  try {
    const res = await apiRequest<{ user: SimulatedUser; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    const user: SimulatedUser = { ...res.user, isSimulated: false };
    setStoredAuthToken(res.token);
    writeSession(user);
    return { user };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    if (err instanceof ApiNetworkError) {
      return loginSimulatedUser(input);
    }
    return { error: 'تعذر تسجيل الدخول حالياً.' };
  }
}

export async function fetchCurrentUserWithApi(): Promise<SimulatedUser | null> {
  try {
    const res = await apiRequest<{ user: SimulatedUser }>('/auth/me');
    const user: SimulatedUser = { ...res.user, isSimulated: false };
    writeSession(user);
    return user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      const cached = getCurrentSimulatedUser();
      if (cached?.isSimulated) return cached;
      logoutSimulatedUser();
      return null;
    }
    return getCurrentSimulatedUser();
  }
}

export async function logoutUserWithApi(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch {
    // Always clear local session even if API is unreachable
  }
  logoutSimulatedUser();
}

export async function updateProfileWithApi(input: {
  fullName: string;
  phone: string;
}): Promise<{ user?: SimulatedUser; error?: string }> {
  const fullName = input.fullName.trim();
  const phone = input.phone.trim();

  if (fullName.length < 3) {
    return { error: 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).' };
  }
  if (!isValidEgyptianPhone(phone)) {
    return { error: 'يُرجى إدخال رقم هاتف مصري صحيح.' };
  }

  try {
    const res = await apiRequest<{ user: SimulatedUser; token: string }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({ fullName, phone }),
    });
    const updated: SimulatedUser = { ...res.user, isSimulated: false };
    setStoredAuthToken(res.token);
    writeSession(updated);
    return { user: updated };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    if (err instanceof ApiNetworkError) {
      const current = getCurrentSimulatedUser();
      if (!current) return { error: 'لا توجد جلسة نشطة حالياً.' };
      const updated: SimulatedUser = { ...current, fullName, phone };
      writeSession(updated);
      return { user: updated };
    }
    return { error: 'تعذر تحديث البيانات حالياً.' };
  }
}

export async function changePasswordWithApi(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!input.currentPassword) {
    return { ok: false, error: 'يُرجى إدخال كلمة المرور الحالية.' };
  }
  if (input.newPassword.length < 6) {
    return { ok: false, error: 'كلمة المرور الجديدة يجب أن لا تقل عن 6 أحرف.' };
  }

  try {
    await apiRequest('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: 'تغيير كلمة المرور يتطلب اتصالاً بخادم المعرض.' };
  }
}
