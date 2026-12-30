import { DEALERSHIP_CONFIG } from '../config/dealership';
import { VEHICLES_CATALOG } from '../data/vehicles';
import type { BodyType, VehicleCondition, VehicleRecord } from '../types/vehicle';
import type { InstallmentFaqItem } from '../utils/installmentCalculator';
import type { SortOption } from '../utils/vehicleFilters';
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

export interface VehicleQueryParams {
  condition?: VehicleCondition;
  brand?: string;
  model?: string;
  year?: string;
  minPrice?: string;
  maxPrice?: string;
  bodyType?: BodyType | '';
  maxMileage?: string;
  sortBy?: SortOption;
  featured?: boolean;
  bestSeller?: boolean;
}

export interface VehicleQueryResponse {
  items: VehicleRecord[];
  total: number;
  bodyTypeCounts: Record<BodyType | 'all', number>;
  filterOptions: {
    brands: string[];
    models: string[];
    years: number[];
  };
}

export async function queryVehiclesFromApi(
  params: VehicleQueryParams = {}
): Promise<VehicleQueryResponse | null> {
  try {
    const qs = new URLSearchParams();
    if (params.condition) qs.set('condition', params.condition);
    if (params.brand) qs.set('brand', params.brand);
    if (params.model) qs.set('model', params.model);
    if (params.year) qs.set('year', params.year);
    if (params.minPrice) qs.set('minPrice', params.minPrice);
    if (params.maxPrice) qs.set('maxPrice', params.maxPrice);
    if (params.bodyType) qs.set('bodyType', params.bodyType);
    if (params.maxMileage) qs.set('maxMileage', params.maxMileage);
    if (params.sortBy && params.sortBy !== 'featured') qs.set('sortBy', params.sortBy);
    if (params.featured) qs.set('featured', 'true');
    if (params.bestSeller) qs.set('bestSeller', 'true');

    const queryStr = qs.toString();
    return await apiRequest<VehicleQueryResponse>(`/vehicles${queryStr ? `?${queryStr}` : ''}`);
  } catch {
    return null;
  }
}

/**
 * Live Express.js API catalog fetchers (fall back cleanly to local catalog when API is offline).
 */
export async function fetchVehiclesFromApi(
  condition?: VehicleCondition
): Promise<VehicleRecord[]> {
  const res = await queryVehiclesFromApi(condition ? { condition } : {});
  if (res) return res.items;
  return condition ? getVehiclesByCondition(condition) : getAllVehicles();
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

export type DealershipInfoWithStats = typeof DEALERSHIP_CONFIG & {
  stats: DealershipLiveStats;
};

export async function fetchDealershipInfoFromApi(): Promise<DealershipInfoWithStats | null> {
  try {
    return await apiRequest<DealershipInfoWithStats>('/dealership');
  } catch {
    return null;
  }
}

export async function fetchDealershipStatsFromApi(): Promise<DealershipLiveStats | null> {
  const info = await fetchDealershipInfoFromApi();
  return info?.stats ?? null;
}
