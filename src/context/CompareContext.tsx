import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { MAX_COMPARE_VEHICLES } from '../utils/compareUtils';

const COMPARE_STORAGE_KEY = 'luxury_gb_compare_v1';

function readStoredCompareIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
    ).slice(0, MAX_COMPARE_VEHICLES);
  } catch {
    return [];
  }
}

function writeStoredCompareIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage access restrictions
  }
}

interface CompareContextValue {
  compareIds: string[];
  maxCompare: number;
  limitNotice: string | null;
  isCompared: (vehicleId: string) => boolean;
  toggleCompare: (vehicleId: string) => void;
  addCompare: (vehicleId: string) => void;
  removeCompare: (vehicleId: string) => void;
  replaceCompareIds: (ids: string[]) => void;
  clearCompare: () => void;
  dismissLimitNotice: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareIds, setCompareIds] = useState<string[]>(() => readStoredCompareIds());
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  useEffect(() => {
    writeStoredCompareIds(compareIds);
  }, [compareIds]);

  useEffect(() => {
    if (!limitNotice) return;
    const timer = window.setTimeout(() => setLimitNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [limitNotice]);

  const isCompared = useCallback(
    (vehicleId: string) => compareIds.includes(vehicleId),
    [compareIds]
  );

  const addCompare = useCallback((vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) return prev;
      if (prev.length >= MAX_COMPARE_VEHICLES) {
        setLimitNotice(
          `يمكن مقارنة ${MAX_COMPARE_VEHICLES} سيارات كحد أقصى في نفس الوقت. أزل سيارة لإضافة أخرى.`
        );
        return prev;
      }
      setLimitNotice(null);
      return [...prev, vehicleId];
    });
  }, []);

  const removeCompare = useCallback((vehicleId: string) => {
    setLimitNotice(null);
    setCompareIds((prev) => prev.filter((id) => id !== vehicleId));
  }, []);

  const toggleCompare = useCallback((vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        setLimitNotice(null);
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= MAX_COMPARE_VEHICLES) {
        setLimitNotice(
          `يمكن مقارنة ${MAX_COMPARE_VEHICLES} سيارات كحد أقصى في نفس الوقت. أزل سيارة لإضافة أخرى.`
        );
        return prev;
      }
      setLimitNotice(null);
      return [...prev, vehicleId];
    });
  }, []);

  const replaceCompareIds = useCallback((ids: string[]) => {
    const clean = Array.from(new Set(ids.filter(Boolean))).slice(0, MAX_COMPARE_VEHICLES);
    setLimitNotice(null);
    setCompareIds(clean);
  }, []);

  const clearCompare = useCallback(() => {
    setLimitNotice(null);
    setCompareIds([]);
  }, []);

  const dismissLimitNotice = useCallback(() => setLimitNotice(null), []);

  return (
    <CompareContext.Provider
      value={{
        compareIds,
        maxCompare: MAX_COMPARE_VEHICLES,
        limitNotice,
        isCompared,
        toggleCompare,
        addCompare,
        removeCompare,
        replaceCompareIds,
        clearCompare,
        dismissLimitNotice,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within CompareProvider');
  }
  return ctx;
}
