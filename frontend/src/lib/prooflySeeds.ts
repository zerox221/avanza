/**
 * Proofly Pro - Seed Data & Cinematic Placeholders
 * Follows Section 6 and Section 10 of Proofly Pro Specification
 */

import { Tracker, Photo } from '../types';

export interface CinematicPalette {
  sky: string;
  sun: string;
  farHill: string;
  nearHill: string;
}

export const CINEMATIC_PALETTES: CinematicPalette[] = [
  { sky: '#0F2A24', sun: '#2DD4A7', farHill: '#14463B', nearHill: '#071512' },
  { sky: '#1A1D2E', sun: '#FFB020', farHill: '#2A2F55', nearHill: '#0B0D18' },
  { sky: '#10231F', sun: '#EDEDED', farHill: '#1E6F5C', nearHill: '#071512' },
  { sky: '#201A10', sun: '#FFB020', farHill: '#4A3A14', nearHill: '#120E06' },
  { sky: '#16191D', sun: '#2DD4A7', farHill: '#23282E', nearHill: '#0B0D0F' },
];

/**
 * Generates an SVG cinematic placeholder tile (sky, sun dot, two hills)
 */
export function getCinematicPlaceholderUrl(index = 0, width = 600, height = 400): string {
  const p = CINEMATIC_PALETTES[Math.abs(index) % CINEMATIC_PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <rect width="${width}" height="${height}" fill="${p.sky}"/>
    <circle cx="${width * 0.72}" cy="${height * 0.32}" r="${width * 0.04}" fill="${p.sun}"/>
    <path d="M0,${height} L0,${height * 0.62} Q${width * 0.38},${height * 0.44} ${width},${height * 0.58} L${width},${height} Z" fill="${p.farHill}"/>
    <path d="M0,${height} L0,${height * 0.76} Q${width * 0.58},${height * 0.52} ${width},${height * 0.7} L${width},${height} Z" fill="${p.nearHill}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Seed Trackers
 */
export const SEED_TRACKERS: any[] = [
  {
    _id: 'seed_amla',
    name: 'Eating Amla',
    description: '1 Indian gooseberry every morning for immunity and digestion.',
    category: 'Health',
    startDate: '2026-11-20',
    startDateStr: '2026-11-20',
    targetDays: 30,
    status: 'active',
    currentStreak: 2,
    longestStreak: 2,
    totalPhotos: 2,
    todayCaptured: true,
  },
  {
    _id: 'seed_run',
    name: 'Morning Run',
    description: 'Daily outdoor 5K jog at sunrise.',
    category: 'Fitness',
    startDate: '2026-11-15',
    startDateStr: '2026-11-15',
    targetDays: 60,
    status: 'active',
    currentStreak: 6,
    longestStreak: 6,
    totalPhotos: 6,
    todayCaptured: false,
  },
];
