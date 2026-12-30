import { VEHICLES_CATALOG } from '../data/vehicles';
import type { VehicleCondition, VehicleRecord } from '../types/vehicle';
import type { InstallmentFaqItem } from '../utils/installmentCalculator';
import { apiRequest } from './apiClient';

export function getAllVehicles(): VehicleRecord[] {
  return VEHICLES_CATALOG;
}

export function getVehiclesByCondition(condition: VehicleCondition): VehicleRecord[] {
  return VEHICLES_CATALOG.filter((vehicle) => vehicle.condition === condition);
}

export function getVehicleById(id: string): VehicleRecord | undefined {
  return VEHICLES_CATALOG.find((vehicle) => vehicle.id === id || vehicle.slug === id);
}

export function getFeaturedVehicles(condition?: VehicleCondition): VehicleRecord[] {
  return VEHICLES_CATALOG.filter(
    (vehicle) => vehicle.featured && (!condition || vehicle.condition === condition)
  );
}

export function getBestSellingVehicles(condition?: VehicleCondition): VehicleRecord[] {
  return VEHICLES_CATALOG.filter(
    (vehicle) => vehicle.bestSellerDemo && (!condition || vehicle.condition === condition)
  );
}

/**
 * Live Express.js API catalog fetchers (fall back cleanly to local catalog when API is offline).
 */
export async function fetchVehiclesFromApi(
  condition?: VehicleCondition
): Promise<VehicleRecord[]> {
  try {
    const query = condition ? `?condition=${condition}` : '';
    const data = await apiRequest<{ items: VehicleRecord[] }>(`/vehicles${query}`);
    return data.items;
  } catch {
    return condition ? getVehiclesByCondition(condition) : getAllVehicles();
  }
}

export async function fetchVehicleByIdFromApi(
  id: string
): Promise<VehicleRecord | undefined> {
  try {
    return await apiRequest<VehicleRecord>(`/vehicles/${encodeURIComponent(id)}`);
  } catch {
    return getVehicleById(id);
  }
}

export async function fetchSimilarVehiclesFromApi(id: string): Promise<VehicleRecord[]> {
  try {
    return await apiRequest<VehicleRecord[]>(`/vehicles/${encodeURIComponent(id)}/similar`);
  } catch {
    return [];
  }
}

export async function fetchVehicleFaqsFromApi(
  id: string,
  variantId?: string | null
): Promise<InstallmentFaqItem[] | null> {
  try {
    const qs = variantId ? `?variantId=${encodeURIComponent(variantId)}` : '';
    const res = await apiRequest<{
      vehicleId: string;
      variantId: string | null;
      items: InstallmentFaqItem[];
    }>(`/vehicles/${encodeURIComponent(id)}/faqs${qs}`);
    return res.items;
  } catch {
    return null;
  }
}

export interface DealershipLiveStats {
  totalVehicles: number;
  newCount: number;
  usedCount: number;
  availableCount: number;
  brandsCount: number;
}

export async function fetchDealershipStatsFromApi(): Promise<DealershipLiveStats | null> {
  try {
    const res = await apiRequest<{ stats: DealershipLiveStats }>('/dealership');
    return res.stats;
  } catch {
    return null;
  }
}
