/**
 * Proofly - Lightweight LocalStorage Cache (Metadata Only, Zero Images)
 * Stores tiny JSON metadata for instant 0ms UI hydration while excluding all images/base64 blobs,
 * then seamlessly updates once server requests succeed.
 */

import { DashboardOverview, Photo, Tracker, User } from '../types';

const USER_CACHE_KEY = 'proofly_user_light_v1';
const DASH_CACHE_PREFIX = 'proofly_dash_light_v1_';
const LEGACY_DASH_PREFIX = 'proofly_dash_cache_v2_';

function isImageBlobOrUrl(val?: unknown): boolean {
  return typeof val === 'string' && val.length > 0;
}

/**
 * Strips heavy image fields from User so localStorage only holds lightweight profile identity.
 */
export function stripLightUser(user: User | null | undefined): User | null {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    timezone: user.timezone,
    theme: user.theme,
    notifications: user.notifications,
    createdAt: user.createdAt,
  };
}

/**
 * Strips imageUrl / imageDataUrl / metadata blobs from Photo so only light timeline metadata stays in storage.
 */
export function stripLightPhoto(photo: Photo | null | undefined): Photo | null {
  if (!photo) return null;
  return {
    _id: photo._id,
    trackerId: photo.trackerId,
    userId: photo.userId,
    imageUrl: '',
    source: photo.source,
    capturedAt: photo.capturedAt,
    captureTimestamp: photo.captureTimestamp,
    captureDateStr: photo.captureDateStr,
    captureTimeStr: photo.captureTimeStr,
    dayNumber: photo.dayNumber,
    note: photo.note,
    watermarkApplied: photo.watermarkApplied,
    createdAt: photo.createdAt,
    trackerName: photo.trackerName,
    trackerCategory: photo.trackerCategory,
    trackerCoverColor: photo.trackerCoverColor,
  };
}

/**
 * Strips coverImage and photo image blobs from Tracker while keeping streaks, counts, and recent entry metadata.
 */
export function stripLightTracker(tracker: Tracker): Tracker {
  const lightPhotos = Array.isArray(tracker.photos)
    ? tracker.photos
        .slice(0, 45)
        .map((p) => stripLightPhoto(p))
        .filter((p): p is Photo => p !== null)
    : undefined;

  return {
    _id: tracker._id,
    userId: tracker.userId,
    name: tracker.name,
    description: tracker.description,
    category: tracker.category,
    status: tracker.status,
    startDate: tracker.startDate,
    startDateStr: tracker.startDateStr,
    targetDays: tracker.targetDays,
    frequency: tracker.frequency,
    coverIcon: tracker.coverIcon,
    coverColor: tracker.coverColor,
    reminderTime: tracker.reminderTime,
    createdAt: tracker.createdAt,
    updatedAt: tracker.updatedAt,
    todayCaptured: tracker.todayCaptured,
    todayPhoto: stripLightPhoto(tracker.todayPhoto),
    totalPhotos: tracker.totalPhotos,
    currentStreak: tracker.currentStreak,
    longestStreak: tracker.longestStreak,
    completionRate: tracker.completionRate,
    eligibleDays: tracker.eligibleDays,
    latestPhoto: stripLightPhoto(tracker.latestPhoto),
    photos: lightPhotos,
  };
}

export function stripLightDashboard(dash: DashboardOverview | null | undefined): DashboardOverview | null {
  if (!dash) return null;
  const lightUser = stripLightUser(dash.user);
  return {
    user: lightUser || dash.user,
    todayStr: dash.todayStr,
    counts: dash.counts,
    streaks: dash.streaks,
    consistencyRate: dash.consistencyRate,
    activeTrackers: Array.isArray(dash.activeTrackers)
      ? dash.activeTrackers.map(stripLightTracker)
      : [],
    recentPhotos: Array.isArray(dash.recentPhotos)
      ? dash.recentPhotos
          .slice(0, 20)
          .map((p) => stripLightPhoto(p))
          .filter((p): p is Photo => p !== null)
      : [],
    milestones: Array.isArray(dash.milestones) ? dash.milestones : [],
  };
}

export function purgeLegacyHeavyCaches(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LEGACY_DASH_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

export function readLightUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed._id !== 'string') return null;
    // Safety guard if any stale record had avatar stored
    if (isImageBlobOrUrl(parsed.avatar)) delete parsed.avatar;
    return parsed as User;
  } catch {
    return null;
  }
}

export function writeLightUser(user: User | null): void {
  try {
    if (!user) {
      localStorage.removeItem(USER_CACHE_KEY);
      return;
    }
    const clean = stripLightUser(user);
    if (clean) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function readLightDashboard(userId?: string): {
  dashboard: DashboardOverview | null;
  trackers: Tracker[];
} {
  if (!userId) return { dashboard: null, trackers: [] };
  try {
    const raw = localStorage.getItem(DASH_CACHE_PREFIX + userId);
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

export function writeLightDashboard(
  userId: string | undefined,
  dashboard: DashboardOverview | null,
  trackers: Tracker[]
): void {
  if (!userId) return;
  const payload = JSON.stringify({
    dashboard: stripLightDashboard(dashboard),
    trackers: Array.isArray(trackers) ? trackers.map(stripLightTracker) : [],
    ts: Date.now(),
  });

  try {
    purgeLegacyHeavyCaches();
    localStorage.setItem(DASH_CACHE_PREFIX + userId, payload);
  } catch {
    // Evict older dash caches and retry once
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith(DASH_CACHE_PREFIX) && k !== DASH_CACHE_PREFIX + userId) {
          localStorage.removeItem(k);
        }
      }
      localStorage.setItem(DASH_CACHE_PREFIX + userId, payload);
    } catch {
      // Ignore quota overflow
    }
  }
}

export function clearAllLightCaches(): void {
  try {
    localStorage.removeItem(USER_CACHE_KEY);
    purgeLegacyHeavyCaches();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DASH_CACHE_PREFIX)) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage errors
  }
}
