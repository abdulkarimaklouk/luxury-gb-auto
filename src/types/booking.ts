export type AppointmentPurpose = 'inspection' | 'contract';

export const SUGGESTED_TIME_WINDOWS = [
  '11:00 ص – 01:00 م',
  '01:00 م – 04:00 م',
  '04:00 م – 07:00 م',
  '07:00 م – 09:30 م',
] as const;

export type AppointmentTimeSlot = (typeof SUGGESTED_TIME_WINDOWS)[number];

export interface AppointmentRequest {
  purpose: AppointmentPurpose;
  vehicleId: string;
  vehicleTitle: string;
  vehiclePriceDisplay: string;
  variantName?: string;
  branchId: 'ismailia' | 'nasr-city';
  branchNameAr: string;
  preferredDate: string;
  preferredTime: AppointmentTimeSlot;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  purchasePreference?: 'cash' | 'installment' | 'discuss';
  notes?: string;
}

export interface AppointmentRecord extends AppointmentRequest {
  referenceId: string;
  createdAt: string;
  status: 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled';
  isSimulated?: boolean;
}
