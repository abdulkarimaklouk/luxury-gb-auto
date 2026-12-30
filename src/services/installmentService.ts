import type {
  FinancingProgramId,
  FinancingProgramOption,
  InstallmentCalculationResult,
} from '../utils/installmentCalculator';
import { ApiError, ApiNetworkError, apiRequest } from './apiClient';

export type InstallmentQuoteStatus = 'new' | 'reviewing' | 'approved' | 'closed';

export interface InstallmentQuoteRecord {
  id: string;
  referenceId: string;
  userId?: string;
  vehicleId: string;
  vehicleTitle: string;
  variantId?: string;
  variantName?: string;
  vehiclePriceEGP: number;
  downPaymentEGP: number;
  downPaymentPercent: number;
  months: number;
  monthlyInstallmentEGP: number;
  programId: FinancingProgramId | string;
  customerName: string;
  customerPhone: string;
  notes?: string;
  status: InstallmentQuoteStatus;
  createdAt: string;
  isLocalOnly?: boolean;
}

export interface CreateInstallmentQuoteInput {
  vehicleId: string;
  variantId?: string;
  downPaymentEGP: number;
  months: number;
  programId?: FinancingProgramId;
  customerName: string;
  customerPhone: string;
  notes?: string;
}

const LOCAL_QUOTES_KEY = 'luxury_gb_installment_quotes_v1';

export function getLocalInstallmentQuotes(): InstallmentQuoteRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalInstallmentQuote(record: InstallmentQuoteRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getLocalInstallmentQuotes();
    window.localStorage.setItem(LOCAL_QUOTES_KEY, JSON.stringify([record, ...existing]));
  } catch {
    // Ignore storage quota / restriction errors
  }
}

export async function submitInstallmentQuoteWithApi(
  input: CreateInstallmentQuoteInput,
  fallbackMeta?: {
    vehicleTitle: string;
    variantName?: string;
    vehiclePriceEGP: number;
    downPaymentPercent: number;
    monthlyInstallmentEGP: number;
  }
): Promise<InstallmentQuoteRecord> {
  try {
    const saved = await apiRequest<InstallmentQuoteRecord>('/installments/quotes', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    saveLocalInstallmentQuote(saved);
    return saved;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof ApiNetworkError && fallbackMeta) {
      const localRecord: InstallmentQuoteRecord = {
        id: `qt_local_${Date.now()}`,
        referenceId: `GB-FIN-${Math.floor(100000 + Math.random() * 900000)}`,
        vehicleId: input.vehicleId,
        vehicleTitle: fallbackMeta.vehicleTitle,
        variantId: input.variantId,
        variantName: fallbackMeta.variantName,
        vehiclePriceEGP: fallbackMeta.vehiclePriceEGP,
        downPaymentEGP: input.downPaymentEGP,
        downPaymentPercent: fallbackMeta.downPaymentPercent,
        months: input.months,
        monthlyInstallmentEGP: fallbackMeta.monthlyInstallmentEGP,
        programId: input.programId ?? 'standard',
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        notes: input.notes,
        status: 'new',
        createdAt: new Date().toISOString(),
        isLocalOnly: true,
      };
      saveLocalInstallmentQuote(localRecord);
      return localRecord;
    }
    throw err;
  }
}

export async function fetchMyInstallmentQuotesWithApi(): Promise<InstallmentQuoteRecord[]> {
  try {
    return await apiRequest<InstallmentQuoteRecord[]>('/installments/quotes/my');
  } catch {
    return getLocalInstallmentQuotes();
  }
}

export async function fetchInstallmentProgramsWithApi(): Promise<FinancingProgramOption[] | null> {
  try {
    return await apiRequest<FinancingProgramOption[]>('/installments/programs');
  } catch {
    return null;
  }
}

export interface CalculateInstallmentApiInput {
  vehicleId?: string;
  variantId?: string;
  vehiclePriceEGP?: number;
  condition?: 'new' | 'used';
  year?: number;
  downPaymentEGP: number;
  programId?: FinancingProgramId;
}

export async function calculateInstallmentWithApi(
  input: CalculateInstallmentApiInput
): Promise<InstallmentCalculationResult | null> {
  try {
    return await apiRequest<InstallmentCalculationResult>('/installments/calculate', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  } catch {
    return null;
  }
}
