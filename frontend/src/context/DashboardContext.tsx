/**
 * Proofly - Dashboard & Trackers Context
 * Synchronously hydrates UI from lightweight image-free localStorage on open,
 * dispatches live server requests immediately in parallel, and swaps in full server data cleanly.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { DashboardOverview, Tracker } from '../types';
import { useAuth } from './AuthContext';
import { SEED_TRACKERS } from '../lib/prooflySeeds';
import { readLightDashboard, writeLightDashboard } from '../lib/lightCache';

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

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id;

  const initialCache = readLightDashboard(userId);
  const [dashboard, setDashboard] = useState<DashboardOverview | null>(initialCache.dashboard);
  const [trackers, setTrackers] = useState<Tracker[]>(initialCache.trackers);
  const [loading, setLoading] = useState<boolean>(
    Boolean(userId) && !initialCache.dashboard && initialCache.trackers.length === 0
  );
  const [isRefreshing, setIsRefreshing] = useState<boolean>(Boolean(userId));
  const [error, setError] = useState<string | null>(null);

  const fetchingRef = useRef(false);
  const dashboardRef = useRef<DashboardOverview | null>(dashboard);
  const trackersRef = useRef<Tracker[]>(trackers);
  const lastFetchedUserRef = useRef<string | null>(null);

  useEffect(() => {
    dashboardRef.current = dashboard;
  }, [dashboard]);

  useEffect(() => {
    trackersRef.current = trackers;
  }, [trackers]);

  const fetchAll = useCallback(async (silent = false) => {
    if (!userId) {
      setDashboard(null);
      setTrackers([]);
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    if (fetchingRef.current) return;
    fetchingRef.current = true;

    const hasLocal = Boolean(dashboardRef.current) || trackersRef.current.length > 0;
    if (!silent && !hasLocal) {
      setLoading(true);
    }
    setIsRefreshing(true);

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

      let nextDash = dashboardRef.current;
      let nextTrackers = trackersRef.current;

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

      // Persist lightweight metadata only (no image blobs) for next 0ms open
      writeLightDashboard(userId, nextDash, nextTrackers);
      setError(null);
    } catch (err: any) {
      console.error('Failed to sync dashboard context:', err);
      setError(err?.message || 'Failed to sync data');
    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [userId, user?.email]);

  // Synchronous localStorage hydration + immediate parallel server request on launch / user change
  useEffect(() => {
    if (!userId) {
      lastFetchedUserRef.current = null;
      setDashboard(null);
      setTrackers([]);
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    if (lastFetchedUserRef.current === userId) {
      // Same user object refreshed from background getMe() (e.g. avatar loaded) — do not re-fetch or flash
      return;
    }
    lastFetchedUserRef.current = userId;

    const cached = readLightDashboard(userId);
    if (cached.trackers.length > 0 || cached.dashboard) {
      dashboardRef.current = cached.dashboard;
      trackersRef.current = cached.trackers;
      setDashboard(cached.dashboard);
      setTrackers(cached.trackers);
      setLoading(false);
      fetchAll(true);
    } else {
      fetchAll(false);
    }
  }, [userId, fetchAll]);

  const refreshDashboard = useCallback(async (silent = true) => {
    await fetchAll(silent);
  }, [fetchAll]);

  const updateTrackerLocally = useCallback((updated: Tracker) => {
    setTrackers((prev) => {
      const next = prev.map((t) => (t._id === updated._id ? updated : t));
      writeLightDashboard(userId, dashboardRef.current, next);
      return next;
    });
  }, [userId]);

  const markTrackerCapturedLocally = useCallback((trackerId: string, photoData: any) => {
    setTrackers((prev) => {
      const next = prev.map((t) => {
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
      });
      writeLightDashboard(userId, dashboardRef.current, next);
      return next;
    });

    setDashboard((prev) => {
      if (!prev) return null;
      const newTotal = (prev.counts?.totalPhotos || 0) + 1;
      const newCaptured = (prev.counts?.todayCapturedCount || 0) + 1;
      const newRemaining = Math.max(0, (prev.counts?.todayRemainingCount || 1) - 1);
      const newCurrentStreak = Math.max(1, prev.streaks?.currentStreak || 0);
      const newLongestStreak = Math.max(newCurrentStreak, prev.streaks?.longestStreak || 0, 1);

      const nextDash = {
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
      writeLightDashboard(userId, nextDash, trackersRef.current);
      return nextDash;
    });
  }, [userId]);

  const removeTrackerLocally = useCallback((id: string) => {
    setTrackers((prev) => {
      const next = prev.filter((t) => t._id !== id);
      writeLightDashboard(userId, dashboardRef.current, next);
      return next;
    });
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
  }, [userId]);

  const updateTrackerStatus = useCallback(async (id: string, status: 'active' | 'paused' | 'archived') => {
    setTrackers((prev) => {
      const next = prev.map((t) => (t._id === id ? { ...t, status } : t));
      writeLightDashboard(userId, dashboardRef.current, next);
      return next;
    });
    try {
      await api.updateTrackerStatus(id, status);
      fetchAll(true);
    } catch (err: any) {
      console.error('Failed to update tracker status:', err);
      fetchAll(true);
      throw err;
    }
  }, [userId, fetchAll]);

  const deleteTracker = useCallback(async (id: string): Promise<boolean> => {
    removeTrackerLocally(id);
    try {
      await api.deleteTracker(id);
      fetchAll(true);
      return true;
    } catch (err) {
      console.error('Failed to delete tracker:', err);
      fetchAll(true);
      return false;
    }
  }, [removeTrackerLocally, fetchAll]);

  const deletePhoto = useCallback(async (trackerId: string, photoId: string): Promise<boolean> => {
    setTrackers((prev) => {
      const next = prev.map((t) => {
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
      });
      writeLightDashboard(userId, dashboardRef.current, next);
      return next;
    });
    try {
      await api.deletePhoto(trackerId, photoId);
      fetchAll(true);
      return true;
    } catch (err) {
      console.error('Failed to delete photo:', err);
      fetchAll(true);
      return false;
    }
  }, [userId, fetchAll]);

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
    throw new Error('useDashboard must be used within an AuthProvider');
  }
  return context;
};
