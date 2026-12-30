import {
  normalizeEgyptPhoneDigits,
  type TrackedRequestRecord,
  type TrackingLookupInput,
} from '../types/tracking';
import { ApiError, ApiNetworkError, apiRequest } from './apiClient';
import { getStoredAppointments } from './appointmentService';
import { getLocalInstallmentQuotes } from './installmentService';

function lookupLocally(input: TrackingLookupInput): TrackedRequestRecord | null {
  const ref = input.referenceId.trim().toUpperCase();
  const targetPhone = normalizeEgyptPhoneDigits(input.phone);

  const apt = getStoredAppointments().find(
    (item) =>
      item.referenceId.toUpperCase() === ref &&
      normalizeEgyptPhoneDigits(item.customerPhone) === targetPhone
  );
  if (apt) {
    return {
      kind: 'appointment',
      referenceId: apt.referenceId,
      status: apt.status,
      customerName: apt.customerName,
      createdAt: apt.createdAt,
      vehicleId: apt.vehicleId,
      vehicleTitle: apt.vehicleTitle,
      variantName: apt.variantName,
      purpose: apt.purpose,
      branchNameAr: apt.branchNameAr,
      preferredDate: apt.preferredDate,
      preferredTime: apt.preferredTime,
      isLocalOnly: true,
    };
  }

  const quote = getLocalInstallmentQuotes().find(
    (item) =>
      item.referenceId.toUpperCase() === ref &&
      normalizeEgyptPhoneDigits(item.customerPhone) === targetPhone
  );
  if (quote) {
    return {
      kind: 'installment_quote',
      referenceId: quote.referenceId,
      status: quote.status,
      customerName: quote.customerName,
      createdAt: quote.createdAt,
      vehicleId: quote.vehicleId,
      vehicleTitle: quote.vehicleTitle,
      variantName: quote.variantName,
      downPaymentEGP: quote.downPaymentEGP,
      downPaymentPercent: quote.downPaymentPercent,
      months: quote.months,
      monthlyInstallmentEGP: quote.monthlyInstallmentEGP,
      programId: quote.programId,
      isLocalOnly: true,
    };
  }

  return null;
}

export async function lookupTrackedRequestWithApi(
  input: TrackingLookupInput
): Promise<TrackedRequestRecord> {
  try {
    return await apiRequest<TrackedRequestRecord>('/tracking/lookup', {
      method: 'POST',
      body: JSON.stringify({
        referenceId: input.referenceId.trim().toUpperCase(),
        phone: input.phone.trim(),
      }),
    });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof ApiNetworkError) {
      const local = lookupLocally(input);
      if (local) return local;
      throw new Error('لم يتم العثور على طلب مطابق لرقم المرجع ورقم الهاتف المدخلين.');
    }
    throw err;
  }
}
