
import { useState, useEffect, useCallback } from 'react';
import { Station } from '../types';

const FAVORITES_KEY = 'radio-favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Station[]>([]);

  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error("Could not load favorites from localStorage", error);
    }
  }, []);

  const saveFavorites = (newFavorites: Station[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error("Could not save favorites to localStorage", error);
    }
  };

  const addFavorite = useCallback((station: Station) => {
    setFavorites(prev => {
      if (prev.find(s => s.stationuuid === station.stationuuid)) {
        return prev;
      }
      const newFavorites = [...prev, station];
      saveFavorites(newFavorites);
      return newFavorites;
    });
  }, []);

  const removeFavorite = useCallback((station: Station) => {
    setFavorites(prev => {
      const newFavorites = prev.filter(s => s.stationuuid !== station.stationuuid);
      saveFavorites(newFavorites);
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((station: Station) => {
    return favorites.some(s => s.stationuuid === station.stationuuid);
  }, [favorites]);

  return { favorites, addFavorite, removeFavorite, isFavorite };
};
