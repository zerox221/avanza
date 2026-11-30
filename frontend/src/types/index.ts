/**
 * Avanza Visual Progress Tracking SaaS - Type Definitions
 */

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  timezone: string;
  theme?: 'dark' | 'light';
  notifications?: {
    reminderTime: string;
    emailReminders: boolean;
    streakReminders: boolean;
  };
  createdAt?: string;
}

export type TrackerCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Coding'
  | 'Growth'
  | 'Fitness & Body'
  | 'Skin & Hair'
  | 'Plant & Botany'
  | 'Learning Skills'
  | 'Reading'
  | 'Creative & Art'
  | 'Running & Athletics'
  | 'Personal Growth'
  | 'Custom';

export type TrackerStatus = 'active' | 'paused' | 'archived';

export interface Photo {
  _id: string;
  trackerId: string;
  userId: string;
  imageUrl: string;
  imageDataUrl?: string;
  source?: 'camera' | 'gallery';
  capturedAt?: string;
  uploadedAt?: string;
  captureTimestamp: string;
  captureDateStr: string; // YYYY-MM-DD
  captureTimeStr: string; // "08:42 PM"
  dayNumber: number;
  note?: string;
  watermarkApplied?: boolean;
  metadata?: {
    cameraFacing?: string;
    userAgent?: string;
    fileSize?: number;
  };
  createdAt?: string;
  // Enriched fields
  trackerName?: string;
  trackerCategory?: TrackerCategory;
  trackerCoverColor?: string;
}

export interface Tracker {
  _id: string;
  userId: string;
  name: string;
  description: string;
  category: TrackerCategory;
  status: TrackerStatus;
  startDate: string;
  startDateStr: string;
  targetDays: number | null;
  frequency?: string;
  coverImage?: string;
  coverIcon: string;
  coverColor: string;
  reminderTime: string;
  createdAt: string;
  updatedAt?: string;

  // Enriched fields from API
  todayCaptured?: boolean;
  todayPhoto?: Photo | null;
  totalPhotos?: number;
  currentStreak?: number;
  longestStreak?: number;
  completionRate?: number;
  eligibleDays?: number;
  latestPhoto?: Photo | null;
  photos?: Photo[];
}

export interface HeatmapDay {
  day: number;
  dateStr: string;
  status: 'captured' | 'empty';
  isToday: boolean;
  isFuture: boolean;
  photo: {
    _id: string;
    imageUrl: string;
    captureDateStr: string;
    captureTimeStr: string;
    dayNumber: number;
    note?: string;
  } | null;
  message?: string;
}

export interface MonthlyHeatmapResponse {
  year: number;
  month: number;
  firstDayOfWeek: number;
  daysInMonth: number;
  capturedCount: number;
  totalPhotos: number;
  todayStr: string;
  days: HeatmapDay[];
}

export interface ComparisonData {
  trackerName: string;
  beforePhoto: Photo;
  afterPhoto: Photo;
  daysBetween: number;
  allPhotos: Photo[];
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  unlockedAt: string;
}

export interface DashboardOverview {
  user: User;
  todayStr: string;
  counts: {
    totalTrackers: number;
    activeTrackers: number;
    pausedTrackers: number;
    archivedTrackers: number;
    totalPhotos: number;
    todayCapturedCount: number;
    todayRemainingCount: number;
  };
  streaks: {
    currentStreak: number;
    longestStreak: number;
  };
  consistencyRate: number;
  activeTrackers: Tracker[];
  recentPhotos: Photo[];
  milestones: Milestone[];
}
