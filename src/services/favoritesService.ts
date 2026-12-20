import { ApiNetworkError, apiRequest } from './apiClient';

const FAVORITES_KEY = 'luxury_gb_favorites_v1';

export function getLocalFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function setLocalFavorites(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage access errors
  }
}

export async function fetchFavoritesWithApi(isServerAuthenticated: boolean): Promise<string[]> {
  if (!isServerAuthenticated) {
    return getLocalFavorites();
  }
  try {
    const rows = await apiRequest<Array<{ vehicleId: string; savedAt: string }>>('/favorites');
    const serverIds = rows.map((r) => r.vehicleId);
    setLocalFavorites(serverIds);
    return serverIds;
  } catch {
    return getLocalFavorites();
  }
}

export async function addFavoriteWithApi(
  vehicleId: string,
  isServerAuthenticated: boolean
): Promise<string[]> {
  const next = Array.from(new Set([vehicleId, ...getLocalFavorites()]));
  setLocalFavorites(next);

  if (!isServerAuthenticated) return next;

  try {
    await apiRequest(`/favorites/${encodeURIComponent(vehicleId)}`, { method: 'POST' });
  } catch (err) {
    if (!(err instanceof ApiNetworkError)) {
      throw err;
    }
  }
  return next;
}

export async function removeFavoriteWithApi(
  vehicleId: string,
  isServerAuthenticated: boolean
): Promise<string[]> {
  const next = getLocalFavorites().filter((id) => id !== vehicleId);
  setLocalFavorites(next);

  if (!isServerAuthenticated) return next;

  try {
    await apiRequest(`/favorites/${encodeURIComponent(vehicleId)}`, { method: 'DELETE' });
  } catch (err) {
    if (!(err instanceof ApiNetworkError)) {
      throw err;
    }
  }
  return next;
}
