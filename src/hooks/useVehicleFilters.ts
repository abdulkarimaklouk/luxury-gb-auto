import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { queryVehiclesFromApi, type VehicleQueryResponse } from '../services/vehicleService';
import type { BodyType, VehicleCondition, VehicleRecord } from '../types/vehicle';
import { formatPriceEGP } from '../utils/formatters';
import {
  computeBodyTypeCounts,
  DEFAULT_FILTER_STATE,
  filterAndSortVehicles,
  getAvailableFilterOptions,
  validatePriceRange,
  type SortOption,
  type VehicleFilterState,
} from '../utils/vehicleFilters';

const VALID_BODY_TYPES = new Set<BodyType>([
  'SUV',
  'Sedan',
  'Hatchback',
  'Coupe',
  'MPV',
  'Mini Van',
]);

const VALID_SORTS = new Set<SortOption>([
  'featured',
  'newest',
  'price-asc',
  'price-desc',
  'mileage-asc',
]);

export interface ActiveFilterChip {
  key: keyof VehicleFilterState;
  label: string;
}

export function useVehicleFilters(vehicles: VehicleRecord[], condition?: VehicleCondition) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [serverResult, setServerResult] = useState<VehicleQueryResponse | null>(null);

  const filters: VehicleFilterState = useMemo(() => {
    const rawBody = searchParams.get('bodyType') ?? '';
    const rawSort = searchParams.get('sort') ?? 'featured';

    return {
      brand: searchParams.get('brand') ?? '',
      model: searchParams.get('model') ?? '',
      year: searchParams.get('year') ?? '',
      minPrice: searchParams.get('minPrice') ?? '',
      maxPrice: searchParams.get('maxPrice') ?? '',
      bodyType: VALID_BODY_TYPES.has(rawBody as BodyType) ? (rawBody as BodyType) : '',
      maxMileage: searchParams.get('maxMileage') ?? '',
      sortBy: VALID_SORTS.has(rawSort as SortOption) ? (rawSort as SortOption) : 'featured',
    };
  }, [searchParams]);

  const setParamsFromState = useCallback(
    (next: VehicleFilterState) => {
      const params = new URLSearchParams();
      if (next.brand) params.set('brand', next.brand);
      if (next.model) params.set('model', next.model);
      if (next.year) params.set('year', next.year);
      if (next.minPrice) params.set('minPrice', next.minPrice);
      if (next.maxPrice) params.set('maxPrice', next.maxPrice);
      if (next.bodyType) params.set('bodyType', next.bodyType);
      if (next.maxMileage) params.set('maxMileage', next.maxMileage);
      if (next.sortBy !== 'featured') params.set('sort', next.sortBy);
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const localOptions = useMemo(
    () => getAvailableFilterOptions(vehicles, filters.brand),
    [vehicles, filters.brand]
  );

  const priceError = useMemo(
    () => validatePriceRange(filters.minPrice, filters.maxPrice),
    [filters.minPrice, filters.maxPrice]
  );

  useEffect(() => {
    if (!condition || priceError) {
      setServerResult(null);
      return;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      queryVehiclesFromApi({
        condition,
        brand: filters.brand || undefined,
        model: filters.model || undefined,
        year: filters.year || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        bodyType: filters.bodyType || undefined,
        maxMileage: filters.maxMileage || undefined,
        sortBy: filters.sortBy,
      }).then((res) => {
        if (active) {
          setServerResult(res);
        }
      });
    }, 140);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    condition,
    priceError,
    filters.brand,
    filters.model,
    filters.year,
    filters.minPrice,
    filters.maxPrice,
    filters.bodyType,
    filters.maxMileage,
    filters.sortBy,
  ]);

  const options = serverResult?.filterOptions ?? localOptions;

  const updateFilter = useCallback(
    <K extends keyof VehicleFilterState>(key: K, value: VehicleFilterState[K]) => {
      const next: VehicleFilterState = { ...filters, [key]: value };
      if (key === 'brand') {
        const nextBrandModels = getAvailableFilterOptions(vehicles, String(value)).models;
        if (next.model && !nextBrandModels.includes(next.model)) {
          next.model = '';
        }
      }
      setParamsFromState(next);
    },
    [filters, vehicles, setParamsFromState]
  );

  const clearAllFilters = useCallback(() => {
    setParamsFromState({ ...DEFAULT_FILTER_STATE, sortBy: filters.sortBy });
  }, [filters.sortBy, setParamsFromState]);

  const localFilteredVehicles = useMemo(
    () => filterAndSortVehicles(vehicles, filters),
    [vehicles, filters]
  );

  const localBodyTypeCounts = useMemo(
    () => computeBodyTypeCounts(vehicles, filters),
    [vehicles, filters]
  );

  const filteredVehicles = serverResult?.items ?? localFilteredVehicles;
  const bodyTypeCounts = serverResult?.bodyTypeCounts ?? localBodyTypeCounts;

  const activeFilterChips: ActiveFilterChip[] = useMemo(() => {
    const chips: ActiveFilterChip[] = [];
    if (filters.brand) chips.push({ key: 'brand', label: `الماركة: ${filters.brand}` });
    if (filters.model) chips.push({ key: 'model', label: `الموديل: ${filters.model}` });
    if (filters.year) chips.push({ key: 'year', label: `السنة: ${filters.year}` });
    if (filters.minPrice && !priceError) {
      chips.push({
        key: 'minPrice',
        label: `من: ${formatPriceEGP(Number(filters.minPrice))}`,
      });
    }
    if (filters.maxPrice && !priceError) {
      chips.push({
        key: 'maxPrice',
        label: `إلى: ${formatPriceEGP(Number(filters.maxPrice))}`,
      });
    }
    if (filters.bodyType) chips.push({ key: 'bodyType', label: `الهيكل: ${filters.bodyType}` });
    if (filters.maxMileage) {
      chips.push({
        key: 'maxMileage',
        label: `أقصى عداد: ${Number(filters.maxMileage).toLocaleString('en-US')} كم`,
      });
    }
    return chips;
  }, [filters, priceError]);

  return {
    filters,
    options,
    priceError,
    filteredVehicles,
    bodyTypeCounts,
    activeFilterChips,
    updateFilter,
    clearAllFilters,
  };
}
