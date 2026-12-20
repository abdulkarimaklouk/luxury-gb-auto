import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  addFavoriteWithApi,
  fetchFavoritesWithApi,
  getLocalFavorites,
  removeFavoriteWithApi,
} from '../services/favoritesService';
import { useAuth } from './AuthContext';

interface FavoritesContextValue {
  favoriteIds: string[];
  isFavorite: (vehicleId: string) => boolean;
  toggleFavorite: (vehicleId: string) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isServerAuthenticated = Boolean(user && !user.isSimulated);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getLocalFavorites());

  useEffect(() => {
    let active = true;
    fetchFavoritesWithApi(isServerAuthenticated).then((ids) => {
      if (active) setFavoriteIds(ids);
    });
    return () => {
      active = false;
    };
  }, [isServerAuthenticated, user?.id]);

  const isFavorite = useCallback(
    (vehicleId: string) => favoriteIds.includes(vehicleId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (vehicleId: string) => {
      const currentlySaved = favoriteIds.includes(vehicleId);
      setFavoriteIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== vehicleId) : [vehicleId, ...prev]
      );
      try {
        const updated = currentlySaved
          ? await removeFavoriteWithApi(vehicleId, isServerAuthenticated)
          : await addFavoriteWithApi(vehicleId, isServerAuthenticated);
        setFavoriteIds(updated);
      } catch {
        // Revert optimistic update on real API error
        setFavoriteIds((prev) =>
          currentlySaved ? [vehicleId, ...prev] : prev.filter((id) => id !== vehicleId)
        );
      }
    },
    [favoriteIds, isServerAuthenticated]
  );

  return (
    <FavoritesContext.Provider value={{ favoriteIds, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return ctx;
}
