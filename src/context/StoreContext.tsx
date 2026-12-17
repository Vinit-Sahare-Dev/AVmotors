import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AdminProfile, SiteSettings } from '../types';
import { adminLogout, fetchCurrentAdmin, fetchSiteSettings } from '../lib/api';

const DEFAULT_SETTINGS: SiteSettings = {
  business_name: 'AV MOTORS',
  tagline: 'Find Your Next Drive.',
  supporting_tagline: 'Quality Pre-Owned Cars. Trusted Deals.',
  phone: '+91 98200 45120',
  whatsapp_number: '919820045120',
  email: 'concierge@avmotors.in',
  address: 'Plot 14, Ground Floor, Showroom Avenue, Sector 18, Gurugram, Haryana 122015',
  city: 'Gurugram, NCR',
  google_maps_url: 'https://maps.google.com/?q=Sector+18+Gurugram',
  business_hours: 'Mon - Sun: 10:00 AM - 7:30 PM',
  instagram_url: 'https://instagram.com/avmotors.india',
  facebook_url: 'https://facebook.com/avmotors.india',
  youtube_url: 'https://youtube.com/@avmotorsindia',
  show_demo_notice: true,
};

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface StoreContextValue {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
  favourites: string[];
  toggleFavourite: (vehicleId: string) => void;
  isFavourite: (vehicleId: string) => boolean;
  compareIds: string[];
  toggleCompare: (vehicleId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  recordViewed: (vehicleId: string) => void;
  admin: AdminProfile | null;
  adminLoading: boolean;
  setAdmin: (admin: AdminProfile | null) => void;
  logoutAdmin: () => Promise<void>;
  toasts: ToastItem[];
  notify: (type: ToastItem['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readIdList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [favourites, setFavourites] = useState<string[]>(() => readIdList('av_favourites'));
  const [compareIds, setCompareIds] = useState<string[]>(() => readIdList('av_compare'));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readIdList('av_recently_viewed')
  );
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastItem['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const refreshSettings = useCallback(async () => {
    try {
      const s = await fetchSiteSettings();
      setSettings(s);
    } catch {
      // keep default fallback
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    fetchCurrentAdmin()
      .then((a) => setAdmin(a))
      .finally(() => setAdminLoading(false));
  }, [refreshSettings]);

  const toggleFavourite = useCallback(
    (vehicleId: string) => {
      setFavourites((prev) => {
        const exists = prev.includes(vehicleId);
        const next = exists ? prev.filter((id) => id !== vehicleId) : [vehicleId, ...prev];
        try {
          localStorage.setItem('av_favourites', JSON.stringify(next));
        } catch {
          // ignore
        }
        notify('info', exists ? 'Removed from saved favourites.' : 'Saved to your favourites.');
        return next;
      });
    },
    [notify]
  );

  const isFavourite = useCallback(
    (vehicleId: string) => favourites.includes(vehicleId),
    [favourites]
  );

  const toggleCompare = useCallback(
    (vehicleId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(vehicleId)) {
          const next = prev.filter((id) => id !== vehicleId);
          localStorage.setItem('av_compare', JSON.stringify(next));
          return next;
        }
        if (prev.length >= 3) {
          notify('info', 'You can compare up to 3 vehicles at once.');
          return prev;
        }
        const next = [...prev, vehicleId];
        localStorage.setItem('av_compare', JSON.stringify(next));
        notify('success', 'Added to car comparison.');
        return next;
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.removeItem('av_compare');
    } catch {
      // ignore
    }
  }, []);

  const recordViewed = useCallback((vehicleId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [vehicleId, ...prev.filter((id) => id !== vehicleId)].slice(0, 8);
      try {
        localStorage.setItem('av_recently_viewed', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const logoutAdmin = useCallback(async () => {
    await adminLogout();
    setAdmin(null);
    notify('info', 'Signed out from AV Motors Admin.');
  }, [notify]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        refreshSettings,
        favourites,
        toggleFavourite,
        isFavourite,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        recordViewed,
        admin,
        adminLoading,
        setAdmin,
        logoutAdmin,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
