import type { AppointmentPurpose, AppointmentRecord } from '../types/booking';
import type {
  BodyType,
  VehicleCondition,
  VehicleImage,
  VehiclePriceChangeRecord,
  VehicleRecord,
  VehicleSpecItem,
} from '../types/vehicle';
import { apiRequest } from './apiClient';
import type { InstallmentQuoteRecord, InstallmentQuoteStatus } from './installmentService';

export type InquiryStatus = 'new' | 'contacted' | 'closed';

export interface AdminInquiryRecord {
  id: string;
  referenceId: string;
  userId?: string;
  vehicleId?: string;
  customerName: string;
  customerPhone: string;
  message: string;
  source: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface AdminOverviewData {
  vehicles: {
    total: number;
    newCount: number;
    usedCount: number;
    availableCount: number;
    reservedCount: number;
  };
  customersCount: number;
  appointments: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  inquiries: {
    total: number;
    newCount: number;
    contacted: number;
    closed: number;
  };
  installmentQuotes: {
    total: number;
    newCount: number;
    reviewing: number;
    approved: number;
  };
  recentAppointments: Array<{
    referenceId: string;
    purpose: AppointmentPurpose;
    vehicleTitle: string;
    branchNameAr: string;
    preferredDate: string;
    customerName: string;
    customerPhone: string;
    status: AppointmentRecord['status'];
    createdAt: string;
  }>;
  recentInquiries: Array<{
    referenceId: string;
    customerName: string;
    customerPhone: string;
    message: string;
    status: InquiryStatus;
    createdAt: string;
  }>;
  recentQuotes: Array<{
    referenceId: string;
    vehicleTitle: string;
    downPaymentEGP: number;
    months: number;
    monthlyInstallmentEGP: number;
    customerName: string;
    status: InstallmentQuoteStatus;
    createdAt: string;
  }>;
}

export interface AdminAppointmentsFilter {
  status?: AppointmentRecord['status'] | '';
  purpose?: AppointmentPurpose | '';
  branchId?: 'ismailia' | 'nasr-city' | '';
}

export interface CreateVehiclePayload {
  condition: VehicleCondition;
  brand: string;
  brandAr: string;
  model: string;
  modelAr: string;
  year: number;
  trim?: string;
  priceEGP: number;
  bodyType: BodyType;
  mileageKm?: number;
  engineCapacity?: string;
  transmission?: string;
  fuelType?: string;
  exteriorColor?: string;
  exteriorColorHex?: string;
  warranty?: string;
  availability?: VehicleRecord['availability'];
  featured?: boolean;
  images: VehicleImage[];
  specs?: VehicleSpecItem[];
}

export interface UpdateVehiclePayload {
  priceEGP?: number;
  availability?: VehicleRecord['availability'];
  featured?: boolean;
  warranty?: string;
  trim?: string;
  showroomOfferNoteAr?: string;
}

export interface CreateVariantPayload {
  nameAr: string;
  nameEn: string;
  officialPriceEGP: number;
  marketPriceEGP?: number;
  transmission?: string;
  engine?: string;
  highlightsAr?: string[];
}

export interface UpdateVariantPayload {
  nameAr?: string;
  nameEn?: string;
  officialPriceEGP?: number;
  marketPriceEGP?: number;
  transmission?: string;
  engine?: string;
  highlightsAr?: string[];
}

export interface CreatePriceHistoryPayload {
  variantNameAr: string;
  previousPriceEGP: number;
  newPriceEGP: number;
  dateIso?: string;
}

export interface SystemHealthData {
  service: string;
  status: string;
  database: string;
  vehiclesCount: number;
  uptimeSeconds: number;
  timestamp: string;
}

export function fetchSystemHealth(): Promise<SystemHealthData> {
  return apiRequest<SystemHealthData>('/health');
}

export function fetchAdminOverview(): Promise<AdminOverviewData> {
  return apiRequest<AdminOverviewData>('/admin/overview');
}

export function fetchAdminAppointments(
  filters: AdminAppointmentsFilter = {}
): Promise<AppointmentRecord[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.purpose) params.set('purpose', filters.purpose);
  if (filters.branchId) params.set('branchId', filters.branchId);
  const qs = params.toString();
  return apiRequest<AppointmentRecord[]>(`/appointments${qs ? `?${qs}` : ''}`);
}

export function updateAdminAppointmentStatus(
  referenceId: string,
  status: AppointmentRecord['status']
): Promise<AppointmentRecord> {
  return apiRequest<AppointmentRecord>(
    `/appointments/${encodeURIComponent(referenceId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export function fetchAdminInquiries(): Promise<AdminInquiryRecord[]> {
  return apiRequest<AdminInquiryRecord[]>('/inquiries');
}

export function updateAdminInquiryStatus(
  referenceId: string,
  status: InquiryStatus
): Promise<{ referenceId: string; status: InquiryStatus }> {
  return apiRequest<{ referenceId: string; status: InquiryStatus }>(
    `/inquiries/${encodeURIComponent(referenceId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export function fetchAdminQuotes(): Promise<InstallmentQuoteRecord[]> {
  return apiRequest<InstallmentQuoteRecord[]>('/installments/quotes');
}

export function updateAdminQuoteStatus(
  referenceId: string,
  status: InstallmentQuoteStatus
): Promise<{ referenceId: string; status: InstallmentQuoteStatus }> {
  return apiRequest<{ referenceId: string; status: InstallmentQuoteStatus }>(
    `/installments/quotes/${encodeURIComponent(referenceId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export function fetchAdminVehicles(): Promise<VehicleRecord[]> {
  return apiRequest<{ items: VehicleRecord[] }>('/vehicles').then((res) => res.items);
}

export function createAdminVehicle(payload: CreateVehiclePayload): Promise<VehicleRecord> {
  return apiRequest<VehicleRecord>('/vehicles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminVehicle(
  id: string,
  payload: UpdateVehiclePayload
): Promise<VehicleRecord> {
  return apiRequest<VehicleRecord>(`/vehicles/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminVehicle(id: string): Promise<{ deletedId: string }> {
  return apiRequest<{ deletedId: string }>(`/vehicles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createAdminVariant(
  vehicleId: string,
  payload: CreateVariantPayload
): Promise<VehicleRecord> {
  return apiRequest<VehicleRecord>(`/vehicles/${encodeURIComponent(vehicleId)}/variants`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminVariant(
  vehicleId: string,
  variantId: string,
  payload: UpdateVariantPayload
): Promise<VehicleRecord> {
  return apiRequest<VehicleRecord>(
    `/vehicles/${encodeURIComponent(vehicleId)}/variants/${encodeURIComponent(variantId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export function deleteAdminVariant(
  vehicleId: string,
  variantId: string
): Promise<{ deletedVariantId: string }> {
  return apiRequest<{ deletedVariantId: string }>(
    `/vehicles/${encodeURIComponent(vehicleId)}/variants/${encodeURIComponent(variantId)}`,
    {
      method: 'DELETE',
    }
  );
}

export function addAdminPriceHistory(
  vehicleId: string,
  payload: CreatePriceHistoryPayload
): Promise<VehiclePriceChangeRecord> {
  return apiRequest<VehiclePriceChangeRecord>(
    `/vehicles/${encodeURIComponent(vehicleId)}/price-history`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}
