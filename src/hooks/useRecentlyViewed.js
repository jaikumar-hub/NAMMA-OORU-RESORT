import { useState, useCallback } from 'react';

const STORAGE_KEY = 'namma_oru_recently_viewed';

export function useRecentlyViewed() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const recordView = useCallback((resort) => {
    if (!resort?.id) return;
    setItems((prev) => {
      const filtered = prev.filter((r) => r.id !== resort.id);
      const compact = {
        id: resort.id,
        name: resort.name,
        location: resort.location,
        priceStarting: resort.priceStarting,
        rating: resort.rating,
        resortType: resort.resortType,
        image: resort.images?.[0] || ''
      };
      const updated = [compact, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
  }, []);

  return { recentlyViewed: items, recordView };
}
