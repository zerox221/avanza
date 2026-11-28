/**
 * Avanza Visual Progress Tracking SaaS - API Client
 * Connects frontend to the Node.js / Express backend.
 */

import {
  User,
  Tracker,
  Photo,
  MonthlyHeatmapResponse,
  ComparisonData,
  DashboardOverview,
} from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('avanza_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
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
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; token: string; user: User }>(res);
  },

  async login(body: { email: string; password: string }) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; token: string; user: User }>(res);
  },

  async logout() {
    const res = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    localStorage.removeItem('avanza_token');
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; user: User }>(res);
  },

  async updateProfile(updates: Partial<User>) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    return handleResponse<{ success: boolean; user: User; message: string }>(res);
  },

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ success: boolean; message: string; resetToken?: string }>(res);
  },

  async resetPassword(token: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // Dashboard & Analytics
  async getDashboard() {
    const res = await fetch(`${API_BASE}/dashboard`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: DashboardOverview }>(res);
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE}/dashboard/analytics`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: any }>(res);
  },

  // Trackers
  async getTrackers() {
    const res = await fetch(`${API_BASE}/trackers`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; count: number; data: Tracker[] }>(res);
  },

  async getTrackerById(id: string) {
    const res = await fetch(`${API_BASE}/trackers/${id}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; data: Tracker }>(res);
  },

  async createTracker(data: Partial<Tracker>) {
    const res = await fetch(`${API_BASE}/trackers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async updateTracker(id: string, data: Partial<Tracker>) {
    const res = await fetch(`${API_BASE}/trackers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async updateTrackerStatus(id: string, status: 'active' | 'paused' | 'archived') {
    const res = await fetch(`${API_BASE}/trackers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    return handleResponse<{ success: boolean; data: Tracker; message: string }>(res);
  },

  async deleteTracker(id: string) {
    const res = await fetch(`${API_BASE}/trackers/${id}`, {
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
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: Photo & { formattedDate: string; dayNumber: number };
    }>(res);
  },

  async getTrackerPhotos(trackerId: string) {
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/photos`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean; count: number; data: Photo[] }>(res);
  },

  async getMonthlyHeatmap(trackerId: string, year?: number, month?: number) {
    const q = new URLSearchParams();
    if (year) q.append('year', year.toString());
    if (month) q.append('month', month.toString());
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/photos/heatmap?${q.toString()}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<MonthlyHeatmapResponse>(res);
  },

  async getComparison(trackerId: string, beforeId?: string, afterId?: string) {
    const q = new URLSearchParams();
    if (beforeId) q.append('beforeId', beforeId);
    if (afterId) q.append('afterId', afterId);
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/photos/comparison?${q.toString()}`, {
      headers: { ...getAuthHeader() },
      credentials: 'include',
    });
    return handleResponse<{ success: boolean } & ComparisonData>(res);
  },

  async updatePhotoNote(trackerId: string, photoId: string, note: string) {
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/photos/${photoId}/note`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      credentials: 'include',
      body: JSON.stringify({ note }),
    });
    return handleResponse<{ success: boolean; data: Photo; message: string }>(res);
  },

  async getTodayStatus(trackerId: string) {
    const res = await fetch(`${API_BASE}/trackers/${trackerId}/today-status`, {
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
