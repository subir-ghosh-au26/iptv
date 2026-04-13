'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const FavoritesContext = createContext(null);

const STORAGE_KEY = 'globaltv_favorites';

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed to load favorites:', e);
    }
    setLoaded(true);
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      } catch (e) {
        console.warn('Failed to save favorites:', e);
      }
    }
  }, [favorites, loaded]);

  const addFavorite = useCallback((channel) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === channel.id)) return prev;
      return [...prev, { id: channel.id, name: channel.name, country: channel.country, categories: channel.categories, addedAt: Date.now() }];
    });
  }, []);

  const removeFavorite = useCallback((channelId) => {
    setFavorites((prev) => prev.filter((f) => f.id !== channelId));
  }, []);

  const toggleFavorite = useCallback((channel) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === channel.id)) {
        return prev.filter((f) => f.id !== channel.id);
      }
      return [...prev, { id: channel.id, name: channel.name, country: channel.country, categories: channel.categories, addedAt: Date.now() }];
    });
  }, []);

  const isFavorite = useCallback(
    (channelId) => favorites.some((f) => f.id === channelId),
    [favorites]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isFavorite,
        count: favorites.length,
        loaded,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
