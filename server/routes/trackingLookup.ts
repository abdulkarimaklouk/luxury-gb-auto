import type { DatabaseSync } from 'node:sqlite';
import {
  normalizeEgyptPhoneDigits,
  type TrackedRequestRecord,
} from '../../src/types/tracking';

function phonesMatch(storedPhone: string, providedPhone: string): boolean {
  const a = normalizeEgyptPhoneDigits(storedPhone);
  const b = normalizeEgyptPhoneDigits(providedPhone);
  return a.length === 10 && a === b;
}

export function lookupTrackedRequest(
  db: DatabaseSync,
  rawReferenceId: string,
  phone: string
): TrackedRequestRecord | null {
  const ref = rawReferenceId.trim().toUpperCase();

  const apt = db
    .prepare('SELECT * FROM appointments WHERE UPPER(reference_id) = ?')
    .get(ref) as Record<string, unknown> | undefined;

  if (apt && phonesMatch(String(apt.customer_phone ?? ''), phone)) {
    return {
      kind: 'appointment',
      referenceId: String(apt.reference_id),
      status: String(apt.status),
      customerName: String(apt.customer_name),
      createdAt: String(apt.created_at),
      updatedAt: apt.updated_at ? String(apt.updated_at) : undefined,
      vehicleId: String(apt.vehicle_id),
      vehicleTitle: String(apt.vehicle_title),
      variantName: apt.variant_name ? String(apt.variant_name) : undefined,
      purpose: apt.purpose === 'contract' ? 'contract' : 'inspection',
      branchNameAr: String(apt.branch_name_ar),
      preferredDate: String(apt.preferred_date),
      preferredTime: String(apt.preferred_time),
    };
  }

  const quote = db
    .prepare('SELECT * FROM installment_quotes WHERE UPPER(reference_id) = ?')
    .get(ref) as Record<string, unknown> | undefined;

  if (quote && phonesMatch(String(quote.customer_phone ?? ''), phone)) {
    return {
      kind: 'installment_quote',
      referenceId: String(quote.reference_id),
      status: String(quote.status),
      customerName: String(quote.customer_name),
      createdAt: String(quote.created_at),
      vehicleId: String(quote.vehicle_id),
      vehicleTitle: String(quote.vehicle_title),
      variantName: quote.variant_name ? String(quote.variant_name) : undefined,
      downPaymentEGP: Number(quote.down_payment_egp),
      downPaymentPercent: Number(quote.down_payment_percent),
      months: Number(quote.months),
      monthlyInstallmentEGP: Number(quote.monthly_installment_egp),
      programId: String(quote.program_id),
    };
  }

  const inq = db
    .prepare('SELECT * FROM inquiries WHERE UPPER(reference_id) = ?')
    .get(ref) as Record<string, unknown> | undefined;

  if (inq && phonesMatch(String(inq.customer_phone ?? ''), phone)) {
    return {
      kind: 'inquiry',
      referenceId: String(inq.reference_id),
      status: String(inq.status),
      customerName: String(inq.customer_name),
      createdAt: String(inq.created_at),
      vehicleId: inq.vehicle_id ? String(inq.vehicle_id) : undefined,
      message: String(inq.message),
    };
  }

  return null;
}
