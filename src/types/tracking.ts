export type TrackedRequestKind = 'appointment' | 'installment_quote' | 'inquiry';

export interface TrackingLookupInput {
  referenceId: string;
  phone: string;
}

export interface TrackedRequestRecord {
  kind: TrackedRequestKind;
  referenceId: string;
  status: string;
  customerName: string;
  createdAt: string;
  updatedAt?: string;
  vehicleId?: string;
  vehicleTitle?: string;
  variantName?: string;
  purpose?: 'inspection' | 'contract';
  branchNameAr?: string;
  preferredDate?: string;
  preferredTime?: string;
  downPaymentEGP?: number;
  downPaymentPercent?: number;
  months?: number;
  monthlyInstallmentEGP?: number;
  programId?: string;
  message?: string;
  isLocalOnly?: boolean;
}

/** Normalizes Egyptian mobile numbers to their 10-digit national form (1XXXXXXXXX). */
export function normalizeEgyptPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits.slice(-10);
}

export function isValidReferenceIdFormat(ref: string): boolean {
  return /^GB-(INSP|CONT|FIN|INQ)-\d{4,10}$/i.test(ref.trim());
}
