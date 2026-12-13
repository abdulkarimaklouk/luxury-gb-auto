import { beforeEach, describe, expect, it } from 'vitest';
import {
  getStoredAppointments,
  isValidEgyptianPhone,
  submitAppointment,
  validateAppointmentForm,
} from '../appointmentService';

describe('appointmentService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates Egyptian mobile phone formats', () => {
    expect(isValidEgyptianPhone('01273872335')).toBe(true);
    expect(isValidEgyptianPhone('+20 100 037 7523')).toBe(true);
    expect(isValidEgyptianPhone('12345')).toBe(false);
  });

  it('returns clear errors for missing or invalid booking fields', () => {
    const errors = validateAppointmentForm({
      vehicleId: '',
      branchId: 'ismailia',
      preferredDate: '2020-01-01',
      preferredTime: '',
      customerName: 'أ',
      customerPhone: '000',
    });

    expect(errors.vehicleId).toBeDefined();
    expect(errors.preferredDate).toBeDefined();
    expect(errors.preferredTime).toBeDefined();
    expect(errors.customerName).toBeDefined();
    expect(errors.customerPhone).toBeDefined();
  });

  it('submits and persists an inspection appointment associated with the vehicle', () => {
    const record = submitAppointment({
      purpose: 'inspection',
      vehicleId: 'mb-c180-amg-2025',
      vehicleTitle: 'Mercedes-Benz C180 2025',
      vehiclePriceDisplay: '3,650,000 ج.م',
      branchId: 'ismailia',
      branchNameAr: 'فرع الإسماعيلية',
      preferredDate: '2026-12-20',
      preferredTime: '01:00 م – 04:00 م',
      customerName: 'كريم محمد',
      customerPhone: '01273872335',
    });

    expect(record.referenceId.startsWith('GB-INSP-')).toBe(true);
    expect(record.isSimulated).toBe(true);
    expect(record.status).toBe('pending_confirmation');

    const stored = getStoredAppointments();
    expect(stored).toHaveLength(1);
    expect(stored[0].vehicleId).toBe('mb-c180-amg-2025');
  });
});
