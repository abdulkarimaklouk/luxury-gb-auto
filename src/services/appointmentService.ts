import { DEALERSHIP_CONFIG } from '../config/dealership';
import type { AppointmentRecord, AppointmentRequest } from '../types/booking';
import { ApiNetworkError, apiRequest } from './apiClient';

const STORAGE_KEY = 'luxury_gb_appointments_v1';

export function isValidEgyptianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+?20)?0?1[0125]\d{8}$/.test(cleaned);
}

export interface AppointmentFormErrors {
  vehicleId?: string;
  branchId?: string;
  preferredDate?: string;
  preferredTime?: string;
  customerName?: string;
  customerPhone?: string;
}

export function validateAppointmentForm(input: {
  vehicleId: string;
  branchId: string;
  preferredDate: string;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
}): AppointmentFormErrors {
  const errors: AppointmentFormErrors = {};

  if (!input.vehicleId.trim()) {
    errors.vehicleId = 'يُرجى اختيار السيارة المرتبطة بالموعد.';
  }
  if (!input.branchId) {
    errors.branchId = 'يُرجى اختيار الفرع المفضل.';
  }
  if (!input.preferredDate) {
    errors.preferredDate = 'يُرجى اختيار التاريخ المفضل للموعد.';
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${input.preferredDate}T00:00:00`);
    if (Number.isNaN(chosen.getTime()) || chosen < today) {
      errors.preferredDate = 'يُرجى اختيار تاريخ حالي أو قادم.';
    }
  }
  if (!input.preferredTime) {
    errors.preferredTime = 'يُرجى تحديد الفترة الزمنية المفضلة.';
  }
  if (input.customerName.trim().length < 3) {
    errors.customerName = 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
  }
  if (!isValidEgyptianPhone(input.customerPhone)) {
    errors.customerPhone = 'يُرجى إدخال رقم هاتف مصري صحيح (مثال: 01273872335).';
  }

  return errors;
}

export function getExternalBookingDestination(): string {
  return DEALERSHIP_CONFIG.externalBookingUrl;
}

export function getStoredAppointments(): AppointmentRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAppointmentsForUser(email?: string, phone?: string): AppointmentRecord[] {
  const all = getStoredAppointments();
  if (!email && !phone) return all;
  const cleanPhone = phone?.replace(/[\s\-()]/g, '');
  return all.filter((item) => {
    if (email && item.customerEmail && item.customerEmail.toLowerCase() === email.toLowerCase()) {
      return true;
    }
    if (cleanPhone && item.customerPhone.replace(/[\s\-()]/g, '') === cleanPhone) {
      return true;
    }
    // Also surface requests created in this browser session
    return !item.customerEmail;
  });
}

function generateReferenceId(purpose: AppointmentRequest['purpose']): string {
  const prefix = purpose === 'inspection' ? 'GB-INSP' : 'GB-CONT';
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${rand}`;
}

/**
 * Frontend-only simulated booking submission.
 * Designed behind a clean service boundary so a real CRM/booking API can replace it cleanly.
 */
export function submitAppointment(request: AppointmentRequest): AppointmentRecord {
  const record: AppointmentRecord = {
    ...request,
    referenceId: generateReferenceId(request.purpose),
    createdAt: new Date().toISOString(),
    status: 'pending_confirmation',
    isSimulated: true,
  };

  if (typeof window !== 'undefined') {
    const existing = getStoredAppointments();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...existing]));
  }

  return record;
}

/**
 * Submit appointment to Express.js API (persisted in SQLite), falling back locally if offline.
 */
export async function submitAppointmentWithApi(
  request: AppointmentRequest
): Promise<AppointmentRecord> {
  try {
    const saved = await apiRequest<AppointmentRecord>('/appointments', {
      method: 'POST',
      body: JSON.stringify(request),
    });
    if (typeof window !== 'undefined') {
      const existing = getStoredAppointments();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([saved, ...existing]));
    }
    return saved;
  } catch (err) {
    if (err instanceof ApiNetworkError) {
      return submitAppointment(request);
    }
    throw err;
  }
}

export async function fetchMyAppointmentsWithApi(
  email?: string,
  phone?: string
): Promise<AppointmentRecord[]> {
  try {
    return await apiRequest<AppointmentRecord[]>('/appointments/my');
  } catch {
    return getAppointmentsForUser(email, phone);
  }
}

export interface SlotAvailabilityItem {
  slot: string;
  bookedCount: number;
  capacity: number;
  remaining: number;
  available: boolean;
}

export async function fetchSlotAvailabilityWithApi(
  branchId: 'ismailia' | 'nasr-city',
  date: string
): Promise<SlotAvailabilityItem[] | null> {
  try {
    const res = await apiRequest<{
      branchId: string;
      date: string;
      slots: SlotAvailabilityItem[];
    }>(`/appointments/availability?branchId=${encodeURIComponent(branchId)}&date=${encodeURIComponent(date)}`);
    return res.slots;
  } catch {
    return null;
  }
}

export async function cancelAppointmentWithApi(
  referenceId: string
): Promise<AppointmentRecord> {
  try {
    const updated = await apiRequest<AppointmentRecord>(
      `/appointments/${encodeURIComponent(referenceId)}/cancel`,
      { method: 'PATCH' }
    );
    if (typeof window !== 'undefined') {
      const next = getStoredAppointments().map((item) =>
        item.referenceId === referenceId ? { ...item, status: 'cancelled' as const } : item
      );
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
    return updated;
  } catch (err) {
    if (err instanceof ApiNetworkError && typeof window !== 'undefined') {
      const existing = getStoredAppointments();
      const target = existing.find((item) => item.referenceId === referenceId);
      if (target) {
        const updated: AppointmentRecord = { ...target, status: 'cancelled' };
        const next = existing.map((item) =>
          item.referenceId === referenceId ? updated : item
        );
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return updated;
      }
    }
    throw err;
  }
}

export type InquirySource = 'contact_page' | 'installment_quote' | 'vehicle_inquiry';

export async function submitInquiryWithApi(input: {
  customerName: string;
  customerPhone: string;
  message: string;
  vehicleId?: string;
  source?: InquirySource;
}): Promise<{ referenceId: string; persistedOnServer: boolean }> {
  try {
    const res = await apiRequest<{ referenceId: string }>('/inquiries', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return { referenceId: res.referenceId, persistedOnServer: true };
  } catch (err) {
    if (err instanceof ApiNetworkError) {
      return {
        referenceId: `GB-INQ-${Math.floor(100000 + Math.random() * 900000)}`,
        persistedOnServer: false,
      };
    }
    throw err;
  }
}
