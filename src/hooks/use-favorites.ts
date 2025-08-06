"use client";

import { useState, useEffect, useCallback } from 'react';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';

export type FavoriteImage = GenerateAiImageOutput & { id: string };

const FAVORITES_KEY = 'ai-scroll-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteImage[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedFavorites = window.localStorage.getItem(FAVORITES_KEY);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error("Failed to load favorites from localStorage:", error);
    }
    setIsLoaded(true);
  }, []);

  const addFavorite = useCallback((image: GenerateAiImageOutput) => {
    setFavorites(currentFavorites => {
      const newFavorite: FavoriteImage = { ...image, id: image.imageUrl };
      const updatedFavorites = [...currentFavorites, newFavorite];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      } catch (error) {
        console.error("Failed to save favorites to localStorage:", error);
      }
      return updatedFavorites;
    });
  }, []);

  const removeFavorite = useCallback((imageId: string) => {
     setFavorites(currentFavorites => {
      const updatedFavorites = currentFavorites.filter(fav => fav.id !== imageId);
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      } catch (error) {
        console.error("Failed to save favorites to localStorage:", error);
      }
      return updatedFavorites;
    });
  }, []);

  const isFavorite = useCallback((imageId: string) => {
    if (!isLoaded) return false;
    return favorites.some(fav => fav.id === imageId);
  }, [favorites, isLoaded]);

  return { favorites, addFavorite, removeFavorite, isFavorite, isLoaded };
}
