/**
 * Avanza Visual Progress Tracking SaaS - API Client
 * Connects frontend to the Node.js / Express backend using environment variables.
 */

import {
  User,
  Tracker,
  Photo,
  MonthlyHeatmapResponse,
  ComparisonData,
  DashboardOverview,
} from '../types';

// Read API URL from Vite environment variable with safe fallback
export const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const SERVER_BASE =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '') : '');

/**
 * Resolves full URL for static photo uploads
 */
export function getImageUrl(path: string | undefined | null, fallbackDataUrl?: string): string {
  if (path && (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:'))) {
    return path;
  }
  if (fallbackDataUrl && fallbackDataUrl.startsWith('data:')) {
    return fallbackDataUrl;
  }
  if (!path) return fallbackDataUrl || '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  // If we have a server base, prefix it; otherwise rely on proxy
  return SERVER_BASE ? `${SERVER_BASE}${cleanPath}` : cleanPath;
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('proofly_token') || localStorage.getItem('avanza_token');
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const headers: Record<string, string> = {
    'x-timezone': tz,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function safeFetch(
  url: string,
  options: RequestInit = {},
  timeoutMs = 45000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
    });
  } catch (err: any) {
    console.error('Fetch network error:', err);
    throw new Error(
      err?.name === 'AbortError'
        ? `Request timed out while contacting ${url}.`
        : `Cannot connect to Proofly backend at ${url}.`
    );
  } finally {
    clearTimeout(timer);
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.message || `Request failed with status ${res.status}`;
    const error = new Error(errorMsg) as Error & { status?: number; data?: any };
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  async register(body: { name: string; email: string; password: string; timezone?: string }) {
    const res = await safeFetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; token: string; user: User }>(res);
  },

  async login(body: { email: string; password: string }) {
    const res = await safeFetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; token: string; user: User }>(res);
  },

  async logout() {
    const res = await safeFetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    localStorage.removeItem('avanza_token');
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getMe() {
    const res = await safeFetch(
      `${API_BASE}/auth/me`,
      {
        headers: { ...getAuthHeader() },
        credentials: 'include',
      },
      45000
    );
    return handleResponse<{ success: boolean; user: User }>(res);
  },

  async updateProfile(updates: Partial<User>) {
    const res = await safeFetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    return handleResponse<{ success: boolean; user: User; message: string }>(res);
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const res = await safeFetch(`${API_BASE}/auth/change-password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async deleteAccount() {
    const res = await safeFetch(`${API_BASE}/auth/account`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    localStorage.removeItem('avanza_token');
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async forgotPassword(email: string) {
    const res = await safeFetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ success: boolean; message: string; resetToken?: string }>(res);
  },

  async resetPassword(token: string, newPassword: string) {
    const res = await safeFetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // Dashboard & Analytics
  async getDashboard() {
    const res = await safeFetch(`${API_BASE}/dashboard`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: DashboardOverview }>(res);
  },

  async getAnalytics() {
    const res = await safeFetch(`${API_BASE}/analytics`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: any }>(res);
  },

  // Trackers
  async getTrackers() {
    const res = await safeFetch(`${API_BASE}/trackers`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; count: number; data: Tracker[] }>(res);
  },

  async getTrackerById(id: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${id}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: Tracker }>(res);
  },

  async createTracker(data: Partial<Tracker>) {
    const res = await safeFetch(`${API_BASE}/trackers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async updateTracker(id: string, data: Partial<Tracker>) {
    const res = await safeFetch(`${API_BASE}/trackers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async updateTrackerStatus(id: string, status: 'active' | 'paused' | 'archived') {
    const res = await safeFetch(`${API_BASE}/trackers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async deleteTracker(id: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // Photos & Live Camera Capture
  async captureLivePhoto(
    trackerId: string,
    payload: {
      imageBase64: string;
      note?: string;
      metadata?: { cameraFacing?: string };
    }
  ) {
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: Photo & { formattedDate: string; dayNumber: number };
      photo?: Photo;
    }>(res);
  },

  async capturePhoto(
    trackerId: string,
    payload: {
      imageDataUrl: string;
      capturedAt?: string;
      captureDateStr?: string;
      captureTimeStr?: string;
      source?: 'camera' | 'gallery';
      note?: string;
    }
  ) {
    return this.captureLivePhoto(trackerId, {
      imageBase64: payload.imageDataUrl,
      note: payload.note,
    });
  },

  async getTrackerPhotos(trackerId: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; count: number; data: Photo[] }>(res);
  },

  async getMonthlyHeatmap(trackerId: string, year?: number, month?: number) {
    const q = new URLSearchParams();
    if (year) q.append('year', year.toString());
    if (month) q.append('month', month.toString());
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos/heatmap?${q.toString()}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<MonthlyHeatmapResponse>(res);
  },

  async getComparison(trackerId: string, beforeId?: string, afterId?: string) {
    const q = new URLSearchParams();
    if (beforeId) q.append('beforeId', beforeId);
    if (afterId) q.append('afterId', afterId);
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos/comparison?${q.toString()}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean } & ComparisonData>(res);
  },

  async updatePhotoNote(trackerId: string, photoId: string, note: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos/${photoId}/note`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify({ note }),
    });
    return handleResponse<{ success: boolean; data: Photo; message: string }>(res);
  },

  async deletePhoto(trackerId: string, photoId: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/photos/${photoId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getActivityFeed(params?: { search?: string; trackerId?: string; range?: string }) {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.trackerId) q.append('trackerId', params.trackerId);
    if (params?.range) q.append('range', params.range);

    const res = await safeFetch(`${API_BASE}/activity?${q.toString()}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{
      success: boolean;
      count: number;
      data: (Photo & { trackerName: string; trackerCategory: string; trackerColor: string })[];
      trackers: { _id: string; name: string; category: string }[];
    }>(res);
  },

  async getTodayStatus(trackerId: string) {
    const res = await safeFetch(`${API_BASE}/trackers/${trackerId}/today-status`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{
      success: boolean;
      todayStr: string;
      todayCaptured: boolean;
      todayPhoto: Photo | null;
      message: string;
    }>(res);
  },
};
