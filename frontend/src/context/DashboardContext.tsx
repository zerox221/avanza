import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { DashboardOverview, Tracker } from '../types';
import { useAuth } from './AuthContext';
import { SEED_TRACKERS } from '../lib/prooflySeeds';

interface DashboardContextType {
  dashboard: DashboardOverview | null;
  trackers: Tracker[];
  loading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refreshDashboard: (silent?: boolean) => Promise<void>;
  deleteTracker: (id: string) => Promise<boolean>;
  deletePhoto: (trackerId: string, photoId: string) => Promise<boolean>;
  updateTrackerStatus: (id: string, status: 'active' | 'paused' | 'archived') => Promise<void>;
  updateTrackerLocally: (tracker: Tracker) => void;
  removeTrackerLocally: (id: string) => void;
  markTrackerCapturedLocally: (trackerId: string, photoData: any) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

const CACHE_KEY_PREFIX = 'proofly_dash_cache_v2_';

function readCachedData(userId?: string): { dashboard: DashboardOverview | null; trackers: Tracker[] } {
  if (!userId) return { dashboard: null, trackers: [] };
  try {
    const raw = localStorage.getItem(CACHE_KEY_PREFIX + userId);
    if (!raw) return { dashboard: null, trackers: [] };
    const parsed = JSON.parse(raw);
    return {
      dashboard: parsed?.dashboard || null,
      trackers: Array.isArray(parsed?.trackers) ? parsed.trackers : [],
    };
  } catch {
    return { dashboard: null, trackers: [] };
  }
}

function writeCachedData(userId: string | undefined, dashboard: DashboardOverview | null, trackers: Tracker[]) {
  if (!userId) return;
  try {
    localStorage.setItem(
      CACHE_KEY_PREFIX + userId,
      JSON.stringify({ dashboard, trackers, ts: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const initialCache = readCachedData(user?._id);
  const [dashboard, setDashboard] = useState<DashboardOverview | null>(initialCache.dashboard);
  const [trackers, setTrackers] = useState<Tracker[]>(initialCache.trackers);
  const [loading, setLoading] = useState<boolean>(!initialCache.dashboard && initialCache.trackers.length === 0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Keep a ref to prevent overlapping fetches
  const fetchingRef = useRef(false);

  const fetchAll = useCallback(async (silent = false) => {
    if (!user) {
      setDashboard(null);
      setTrackers([]);
      setLoading(false);
      return;
    }

    if (fetchingRef.current) return;
    fetchingRef.current = true;

    if (!silent) {
      if (!dashboard && trackers.length === 0) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
    } else {
      setIsRefreshing(true);
    }

    try {
      const [dashRes, trackerRes] = await Promise.all([
        api.getDashboard().catch((err) => {
          console.warn('Dashboard fetch warning:', err);
          return null;
        }),
        api.getTrackers().catch((err) => {
          console.warn('Trackers fetch warning:', err);
          return null;
        }),
      ]);

      let nextDash = dashboard;
      let nextTrackers = trackers;

      if (dashRes?.success && dashRes.data) {
        nextDash = dashRes.data;
        setDashboard(dashRes.data);
      }
      if (trackerRes?.success && Array.isArray(trackerRes.data) && trackerRes.data.length > 0) {
        nextTrackers = trackerRes.data;
        setTrackers(trackerRes.data);
      } else if ((!trackerRes?.data || trackerRes.data.length === 0) && user?.email === 'demo@proofly.app') {
        nextTrackers = SEED_TRACKERS as Tracker[];
        setTrackers(nextTrackers);
      } else if (trackerRes?.success && Array.isArray(trackerRes.data)) {
        nextTrackers = trackerRes.data;
        setTrackers(trackerRes.data);
      }

      writeCachedData(user._id, nextDash, nextTrackers);
      setError(null);
    } catch (err: any) {
      console.error('Failed to sync dashboard context:', err);
      setError(err?.message || 'Failed to sync data');
    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [user, dashboard, trackers]);

  // Initial fetch on mount or user change (hydrate cache synchronously first!)
  useEffect(() => {
    if (user) {
      const cached = readCachedData(user._id);
      if (cached.trackers.length > 0 || cached.dashboard) {
        setDashboard(cached.dashboard);
        setTrackers(cached.trackers);
        setLoading(false);
        fetchAll(true);
      } else {
        fetchAll(false);
      }
    } else {
      setDashboard(null);
      setTrackers([]);
      setLoading(false);
    }
  }, [user]);

  const refreshDashboard = useCallback(async (silent = true) => {
    await fetchAll(silent);
  }, [fetchAll]);

  const updateTrackerLocally = useCallback((updated: Tracker) => {
    setTrackers((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  }, []);

  const markTrackerCapturedLocally = useCallback((trackerId: string, photoData: any) => {
    setTrackers((prev) =>
      prev.map((t) => {
        if (t._id === trackerId) {
          const newCurrentStreak = Math.max(1, (t.currentStreak || 0) + 1);
          return {
            ...t,
            todayCaptured: true,
            totalPhotos: (t.totalPhotos || 0) + 1,
            currentStreak: newCurrentStreak,
            longestStreak: Math.max(newCurrentStreak, t.longestStreak || 0, 1),
            latestPhoto: photoData,
            todayPhoto: photoData,
          };
        }
        return t;
      })
    );

    setDashboard((prev) => {
      if (!prev) return null;
      const newTotal = (prev.counts?.totalPhotos || 0) + 1;
      const newCaptured = (prev.counts?.todayCapturedCount || 0) + 1;
      const newRemaining = Math.max(0, (prev.counts?.todayRemainingCount || 1) - 1);
      const newCurrentStreak = Math.max(1, (prev.streaks?.currentStreak || 0));
      const newLongestStreak = Math.max(newCurrentStreak, (prev.streaks?.longestStreak || 0), 1);

      return {
        ...prev,
        counts: {
          ...prev.counts,
          totalPhotos: newTotal,
          todayCapturedCount: newCaptured,
          todayRemainingCount: newRemaining,
        },
        streaks: {
          ...prev.streaks,
          currentStreak: newCurrentStreak,
          longestStreak: newLongestStreak,
        },
      };
    });
  }, []);

  const removeTrackerLocally = useCallback((id: string) => {
    setTrackers((prev) => prev.filter((t) => t._id !== id));
    setDashboard((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        counts: {
          ...prev.counts,
          totalTrackers: Math.max(0, (prev.counts?.totalTrackers || 1) - 1),
        },
      };
    });
  }, []);

  const updateTrackerStatus = useCallback(async (id: string, status: 'active' | 'paused' | 'archived') => {
    // Optimistic update
    setTrackers((prev) =>
      prev.map((t) => (t._id === id ? { ...t, status } : t))
    );
    try {
      await api.updateTrackerStatus(id, status);
      // Background revalidate
      fetchAll(true);
    } catch (err: any) {
      console.error('Failed to update tracker status:', err);
      fetchAll(true);
      throw err;
    }
  }, [fetchAll]);

  const deleteTracker = useCallback(async (id: string): Promise<boolean> => {
    // Optimistic remove
    removeTrackerLocally(id);
    try {
      await api.deleteTracker(id);
      // Re-sync dashboard counters in background
      fetchAll(true);
      return true;
    } catch (err) {
      console.error('Failed to delete tracker:', err);
      fetchAll(true);
      return false;
    }
  }, [removeTrackerLocally, fetchAll]);

  const deletePhoto = useCallback(async (trackerId: string, photoId: string): Promise<boolean> => {
    // Optimistic removal for instant UI
    setTrackers((prev) =>
      prev.map((t) => {
        if (t._id !== trackerId) return t;
        const filteredPhotos = t.photos ? t.photos.filter((p) => p._id !== photoId) : t.photos;
        const nextLatest =
          t.latestPhoto && t.latestPhoto._id === photoId
            ? filteredPhotos && filteredPhotos.length > 0
              ? filteredPhotos[filteredPhotos.length - 1]
              : null
            : t.latestPhoto;
        return {
          ...t,
          photos: filteredPhotos,
          latestPhoto: nextLatest,
          totalPhotos: Math.max(0, (t.totalPhotos || 1) - 1),
        };
      })
    );
    try {
      await api.deletePhoto(trackerId, photoId);
      fetchAll(true);
      return true;
    } catch (err) {
      console.error('Failed to delete photo:', err);
      fetchAll(true);
      return false;
    }
  }, [fetchAll]);

  return (
    <DashboardContext.Provider
      value={{
        dashboard,
        trackers,
        loading,
        isRefreshing,
        error,
        refreshDashboard,
        deleteTracker,
        deletePhoto,
        updateTrackerStatus,
        updateTrackerLocally,
        removeTrackerLocally,
        markTrackerCapturedLocally,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = (): DashboardContextType => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
