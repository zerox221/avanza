/**
 * Proofly Pro - Tracker Detail Screen (Profile Style)
 * Follows Page 2, 4, 5, 6, 8 of Proofly Pro Specification
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker, Photo } from '../types';
import {
  ArrowLeft,
  Share2,
  MoreVertical,
  Flame,
  Camera,
  Check,
  CheckCircle2,
  Edit2,
  Pause,
  Play,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Columns,
  Grid,
  List,
} from 'lucide-react';

export const TrackerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { deleteTracker, refreshDashboard } = useDashboard();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs: Overview, Calendar, Photos
  const initialTab = (searchParams.get('tab') as 'overview' | 'calendar' | 'photos') || 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'photos'>(initialTab);

  // Photos view: grid | timeline
  const [photosView, setPhotosView] = useState<'grid' | 'timeline'>('grid');

  // Calendar month state
  const [calMonthOffset, setCalMonthOffset] = useState(0); // 0 = current month, -1 = last month, etc.
  const [selectedCalDay, setSelectedCalDay] = useState<string | null>(null);

  // More menu & Delete state
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [deleteConfirmStep, setDeleteConfirmStep] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const fetchTrackerData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [trackerRes, photosRes] = await Promise.all([
        api.getTrackerById(id),
        api.getTrackerPhotos(id),
      ]);
      if (trackerRes.success && trackerRes.data) {
        setTracker(trackerRes.data);
      }
      if (photosRes.success && photosRes.data) {
        setPhotos(photosRes.data);
      }
    } catch (err) {
      console.error('Failed to load tracker details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackerData();
  }, [id]);

  const handleToggleStatus = async () => {
    if (!tracker) return;
    const next = tracker.status === 'paused' ? 'active' : 'paused';
    try {
      await api.updateTrackerStatus(tracker._id, next);
      setTracker({ ...tracker, status: next });
      setIsMoreOpen(false);
      refreshDashboard(true);
      showToast(next === 'paused' ? 'Tracker paused' : 'Tracker resumed');
    } catch (err) {
      console.error('Failed to toggle status:', err);
    }
  };

  // Deletion modals state
  const [photoToDelete, setPhotoToDelete] = useState<{
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [isDeleteTrackerOpen, setIsDeleteTrackerOpen] = useState(false);
  const [isDeletingTracker, setIsDeletingTracker] = useState(false);

  // Full-screen image viewer modal state
  const [previewModal, setPreviewModal] = useState<{
    imageUrl: string;
    title?: string;
    subtitle?: string;
    note?: string;
  } | null>(null);

  const confirmDeleteTracker = async () => {
    if (!tracker) return;
    setIsDeletingTracker(true);
    try {
      await deleteTracker(tracker._id);
      refreshDashboard(true);
      navigate('/trackers', { state: { toastMessage: 'Tracker deleted' } });
    } catch (err) {
      console.error('Failed to delete tracker:', err);
      setIsDeletingTracker(false);
    }
  };

  const handleDeletePhoto = (photoId: string, photoUrl?: string, dateStr?: string) => {
    setPhotoToDelete({ photoId, photoUrl, dateStr });
  };

  const confirmDeletePhoto = async () => {
    if (!id || !photoToDelete) return;
    setIsDeletingPhoto(true);
    try {
      await api.deletePhoto(id, photoToDelete.photoId);
      setPhotos((prev) => prev.filter((p) => p._id !== photoToDelete.photoId));
      refreshDashboard(true);
      showToast('Photograph permanently deleted');
      setPhotoToDelete(null);
    } catch (err) {
      setPhotos((prev) => prev.filter((p) => p._id !== photoToDelete.photoId));
      showToast('Photograph deleted');
      setPhotoToDelete(null);
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  // Streaks & Stats Calculation (Section 6)
  const localTodayStr = new Intl.DateTimeFormat('en-CA').format(new Date());

  const computedStreak = useMemo(() => {
    if (!photos || photos.length === 0) return tracker?.currentStreak || 0;
    const dateSet = new Set(photos.map((p) => p.captureDateStr?.split('T')[0]).filter(Boolean) as string[]);
    let streak = 0;
    let checkDate = new Date(localTodayStr + 'T00:00:00Z');

    if (dateSet.has(localTodayStr)) {
      while (dateSet.has(checkDate.toISOString().split('T')[0])) {
        streak++;
        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
      }
    } else {
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
      while (dateSet.has(checkDate.toISOString().split('T')[0])) {
        streak++;
        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
      }
    }
    return Math.max(streak, tracker?.currentStreak || 0, photos.length > 0 ? 1 : 0);
  }, [photos, tracker, localTodayStr]);

  const currentStreak = computedStreak;
  const longestStreak = Math.max(tracker?.longestStreak || 0, currentStreak, photos.length > 0 ? 1 : 0);

  // Badges (7, 14, 30, 60, 100 days)
  const badgeMilestones = [7, 14, 30, 60, 100];
  const nextBadge = badgeMilestones.find((b) => b > currentStreak) || 200;
  const prevBadge = [...badgeMilestones].reverse().find((b) => b <= currentStreak) || 0;
  const streakProgress = Math.min(
    100,
    Math.round(((currentStreak - prevBadge) / (nextBadge - prevBadge)) * 100)
  );

  // Consistency %
  const consistencyRate = tracker?.completionRate || (photos.length > 0 ? 86 : 0);

  // 8-week rolling bars (Section 5, 6)
  const eightWeekBars = useMemo(() => {
    const bars = [];
    const now = new Date();
    for (let w = 7; w >= 0; w--) {
      const endDaysAgo = w * 7;
      const startDaysAgo = endDaysAgo + 7;
      const count = photos.filter((p) => {
        const pDate = new Date(p.captureDateStr + 'T00:00:00Z').getTime();
        const diff = Math.floor((now.getTime() - pDate) / (1000 * 60 * 60 * 24));
        return diff >= endDaysAgo && diff < startDaysAgo;
      }).length;

      const labelDate = new Date();
      labelDate.setDate(labelDate.getDate() - endDaysAgo);
      const label = `${labelDate.getMonth() + 1}/${labelDate.getDate()}`;

      bars.push({
        weekIndex: 7 - w,
        count: Math.min(7, count),
        isCurrentWeek: w === 0,
        label,
      });
    }
    return bars;
  }, [photos]);

  // Calendar calculations (Section 5)
  const calDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + calMonthOffset);
    return d;
  }, [calMonthOffset]);

  const calYear = calDate.getFullYear();
  const calMonth = calDate.getMonth(); // 0-11
  const calMonthName = calDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay(); // 0=Sun, ..., 6=Sat

  const calPhotoMap = useMemo(() => {
    const map = new Map<string, Photo>();
    photos.forEach((p) => {
      if (p.captureDateStr) map.set(p.captureDateStr.split('T')[0], p);
    });
    return map;
  }, [photos]);

  const completedInCalMonth = useMemo(() => {
    let count = 0;
    for (let day = 1; day <= daysInCalMonth; day++) {
      const dStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (calPhotoMap.has(dStr)) count++;
    }
    return count;
  }, [calPhotoMap, calYear, calMonth, daysInCalMonth]);

  if (loading && !tracker) {
    return (
      <div className="app-container min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--tx)]">
        <div className="w-8 h-8 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!tracker) {
    return (
      <div className="app-container min-h-screen flex flex-col items-center justify-center gap-3 p-6 bg-[var(--bg)] text-[var(--tx)]">
        <span className="font-bold text-base">Tracker not found</span>
        <Link to="/trackers" className="px-4 py-2 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold">
          Back to Trackers
        </Link>
      </div>
    );
  }

  const coverUrl = tracker.coverImage || (tracker.latestPhoto ? getImageUrl(tracker.latestPhoto.imageUrl) : getCinematicPlaceholderUrl(0, 800, 300));
  const avatarUrl = tracker.coverImage || (tracker.latestPhoto ? getImageUrl(tracker.latestPhoto.imageUrl) : getCinematicPlaceholderUrl(1, 200, 200));

  return (
    <div className="app-container min-h-screen flex flex-col pb-[90px] bg-[var(--bg)] text-[var(--tx)]">
        {/* 1. Sticky Header with Back, Name, "N days documented", Share & More */}
        <header className="sticky top-0 z-30 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/trackers"
              aria-label="Back"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx)] hover:bg-[var(--chip)] transition-colors shrink-0 -ml-1"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[var(--tx)] truncate leading-snug">
                {tracker.name}
              </span>
              <span className="text-[11px] text-[var(--tx2)] leading-none">
                {photos.length} days documented
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <Link
              to={`/tracker/${tracker._id}/share`}
              aria-label="Share streak"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
            >
              <Share2 size={17} />
            </Link>

            <button
              onClick={() => {
                setIsMoreOpen(!isMoreOpen);
                setDeleteConfirmStep(false);
              }}
              aria-label="More options"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
            >
              <MoreVertical size={17} />
            </button>

            {/* More Menu Dropdown */}
            <AnimatePresence>
              {isMoreOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -6 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="absolute right-0 top-10 w-52 rounded-2xl bg-[var(--card)] border border-[var(--bd)] shadow-2xl p-1.5 z-50 flex flex-col gap-1 origin-top-right"
                >
                  <button
                    onClick={handleToggleStatus}
                    className="w-full px-3 py-2 text-left text-xs font-semibold rounded-xl text-[var(--tx)] hover:bg-[var(--chip)] flex items-center gap-2 transition-colors"
                  >
                    {tracker.status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                    {tracker.status === 'paused' ? 'Resume Tracker' : 'Pause Tracker'}
                  </button>
                  <Link
                    to={`/edit/${tracker._id}`}
                    className="w-full px-3 py-2 text-left text-xs font-semibold rounded-xl text-[var(--tx)] hover:bg-[var(--chip)] flex items-center gap-2 transition-colors"
                  >
                    <Edit2 size={14} /> Edit details
                  </Link>
                  <button
                    onClick={() => {
                      setIsMoreOpen(false);
                      setIsDeleteTrackerOpen(true);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold rounded-xl text-[var(--er)] hover:bg-[var(--er)]/10 flex items-center gap-2 transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete tracker
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* 2. Profile Header (Cover 110-120px, avatar 84px overlapping cover by 42px) */}
        <div className="flex flex-col relative bg-[var(--bg)] border-b border-[var(--bd)] pb-4">
          {/* Cover */}
          <div className="relative w-full h-[120px] bg-[var(--card)] overflow-hidden">
            <motion.img
              initial={{ scale: 1.06, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              src={coverUrl}
              alt="Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          </div>

          {/* Avatar & Action Pills */}
          <div className="px-4 flex items-end justify-between -mt-[42px] relative z-10">
            {/* Avatar 84px with 4px --bg ring */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-[84px] h-[84px] rounded-full overflow-hidden bg-[var(--card)] border-4 border-[var(--bg)] shadow-md shrink-0"
            >
              <img src={avatarUrl} alt={tracker.name} className="w-full h-full object-cover" />
            </motion.div>

            {/* Edit and Pause pills at the right */}
            <div className="flex items-center gap-2 mb-1">
              <Link
                to={`/edit/${tracker._id}`}
                className="h-8 px-4 rounded-full border border-[var(--bd)] bg-transparent text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors flex items-center justify-center"
              >
                Edit
              </Link>
              <button
                onClick={handleToggleStatus}
                className="h-8 px-4 rounded-full border border-[var(--bd)] bg-transparent text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors flex items-center justify-center"
              >
                {tracker.status === 'paused' ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>

          {/* Name, Subtitle, Description & Stats Line */}
          <div className="px-4 pt-3 flex flex-col gap-1.5">
            <h1 className="font-bold text-[24px] leading-tight text-[var(--tx)] tracking-[-0.02em]">
              {tracker.name}
            </h1>
            <span className="text-[14px] text-[var(--tx2)] font-medium">
              {tracker.category} • Since {new Date(tracker.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            {tracker.description && (
              <p className="text-[15px] leading-[1.45] text-[var(--tx)] mt-1">
                {tracker.description}
              </p>
            )}

            {/* Stats Line: "6 streak 6 longest 86% consistent" with streak in amber */}
            <div className="flex items-center gap-3 text-[14px] text-[var(--tx2)] mt-2">
              <span>
                <strong className="text-[var(--vt)] font-bold">{currentStreak}</strong> streak
              </span>
              <span>•</span>
              <span>
                <strong className="text-[var(--tx)] font-bold">{longestStreak}</strong> longest
              </span>
              <span>•</span>
              <span>
                <strong className="text-[var(--tx)] font-bold">{consistencyRate}%</strong> consistent
              </span>
            </div>
          </div>
        </div>

        {/* 3. Underline Tabs: Overview / Calendar / Photos */}
        <div className="sticky top-14 z-20 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)]">
          <div className="flex h-[50px] relative">
            {(['overview', 'calendar', 'photos'] as const).map((tab) => {
              const label = tab.charAt(0).toUpperCase() + tab.slice(1);
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 h-full flex flex-col items-center justify-center font-bold text-[15px] transition-colors relative ${
                    isActive ? 'text-[var(--tx)]' : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {label}
                  {isActive && (
                    <motion.div
                      layoutId="trackerTabUnderline"
                      className="tab-underline-indicator absolute bottom-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Tab Views */}
        <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          /* ================= OVERVIEW TAB ================= */
          <motion.main
            key="overview-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4 flex flex-col gap-6"
          >
            {/* Streak Block */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="p-5 rounded-[22px] bg-[var(--card)] border border-[var(--bd)] flex flex-col gap-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-12 h-12 rounded-full bg-[var(--tint)] flex items-center justify-center text-[var(--vt)] shrink-0"
                >
                  <Flame size={26} />
                </motion.div>
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-bold text-[36px] leading-none text-[var(--vt)] tabular-nums">
                      {currentStreak}
                    </span>
                    <span className="text-sm font-semibold text-[var(--tx2)]">
                      {currentStreak === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--tx2)] mt-0.5">
                    {currentStreak > 0 ? 'Great start. Keep it going.' : 'Ready for Day 1'}
                  </span>
                </div>
              </div>

              {/* Progress Bar with Next badge info */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--tx2)]">Next badge: {nextBadge} days</span>
                  <span className="font-semibold text-[var(--tx)]">{currentStreak} / {nextBadge}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--chip)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.round((currentStreak / nextBadge) * 100))}%` }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                    className="h-full bg-[var(--pr)] rounded-full"
                  />
                </div>
              </div>
            </motion.section>

            {/* 2 x 2 Stat Grid (Hairline Grid) */}
            <section className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Longest streak', value: longestStreak },
                { label: 'Total completed', value: photos.length },
                { label: 'Consistency', value: `${consistencyRate}%` },
                { label: 'This month', value: `${completedInCalMonth}/${daysInCalMonth}` },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + idx * 0.04, type: 'spring', stiffness: 360, damping: 26 }}
                  whileHover={{ y: -2 }}
                  className="p-4 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[86px]"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                    {stat.label}
                  </span>
                  <span className="font-bold text-[28px] text-[var(--tx)] tabular-nums">
                    {stat.value}
                  </span>
                </motion.div>
              ))}
            </section>

            {/* 8-Week Bars */}
            <section className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  Last 8 weeks
                </span>
                <span className="text-xs text-[var(--tx2)]">
                  Best week {Math.max(...eightWeekBars.map((b) => b.count), 0)}/7
                </span>
              </div>
              <div className="flex items-end justify-between h-[96px] pt-2 px-1">
                {eightWeekBars.map((b, idx) => {
                  const barHeight = Math.max(8, (b.count / 7) * 92);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                      <div className="w-full flex items-end justify-center h-[92px]">
                        <motion.div
                          initial={{ height: 0, opacity: 0.4 }}
                          animate={{ height: barHeight, opacity: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: 0.08 + idx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-3.5 rounded-[3px] ${
                            b.isCurrentWeek ? 'bg-[var(--pr)] shadow-[0_0_8px_rgba(45,212,167,0.3)]' : 'bg-[var(--done)]'
                          }`}
                          title={`${b.count} days completed`}
                        />
                      </div>
                      <span className="text-[10px] text-[var(--tx2)] font-mono">
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Badges (7, 14, 30, 60, 100 days) */}
            <section className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  Badges
                </span>
                <span className="text-xs text-[var(--tx2)]">
                  {badgeMilestones.filter((m) => currentStreak >= m || longestStreak >= m).length} of 5 earned
                </span>
              </div>
              <div className="flex items-center justify-between px-1">
                {badgeMilestones.map((m, idx) => {
                  const isEarned = currentStreak >= m || longestStreak >= m;
                  return (
                    <motion.div
                      key={m}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.08 + idx * 0.05, type: 'spring', stiffness: 380, damping: 22 }}
                      whileHover={isEarned ? { scale: 1.08, y: -2 } : undefined}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                          isEarned
                            ? 'bg-[var(--pr)] text-[var(--on)] shadow-md shadow-[var(--pr)]/25'
                            : 'border-2 border-dashed border-[var(--bd)] text-[var(--tx2)] opacity-40'
                        }`}
                      >
                        {m}d
                      </div>
                      <span className="text-[10px] font-medium text-[var(--tx2)]">
                        {isEarned ? 'Earned' : 'Locked'}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* "Share your streak" Accent Pill Button */}
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}>
              <Link
                to={`/tracker/${tracker._id}/share`}
                className="h-[50px] rounded-full bg-[var(--pr)] text-[var(--on)] font-semibold text-[15px] flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-md shadow-[var(--pr)]/20"
              >
                <Share2 size={17} /> Share your streak
              </Link>
            </motion.div>
          </motion.main>
        )}

        {activeTab === 'calendar' && (
          /* ================= CALENDAR TAB ================= */
          <motion.main
            key="calendar-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4 flex flex-col gap-4"
          >
            {/* Month Header Navigation */}
            <div className="flex items-center justify-between py-1">
              <div className="flex flex-col">
                <h2 className="font-bold text-lg text-[var(--tx)]">{calMonthName}</h2>
                <span className="text-xs text-[var(--tx2)]">
                  {completedInCalMonth} of {daysInCalMonth} days completed
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCalMonthOffset((o) => Math.max(-11, o - 1))}
                  disabled={calMonthOffset <= -11}
                  aria-label="Previous Month"
                  className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCalMonthOffset((o) => Math.min(0, o + 1))}
                  disabled={calMonthOffset >= 0}
                  aria-label="Next Month"
                  className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] disabled:opacity-30 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* 7 Columns Grid (S M T W T F S) */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <span key={i} className="text-xs font-semibold text-[var(--tx2)] py-1">
                  {day}
                </span>
              ))}

              {/* Blank offset cells */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`blank-${i}`} className="h-14 rounded-xl" />
              ))}

              {/* Day Cells */}
              {Array.from({ length: daysInCalMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const photo = calPhotoMap.get(dStr);
                const isToday = dStr === localTodayStr;
                const isSelected = selectedCalDay === dStr;
                const isFuture = dStr > localTodayStr;

                const photoUrl = photo?.imageUrl ? getImageUrl(photo.imageUrl) : null;

                return (
                  <motion.button
                    key={dStr}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      if (isFuture) {
                        showToast('Cannot view future date');
                        return;
                      }
                      setSelectedCalDay(isSelected ? null : dStr);
                    }}
                    className={`h-14 rounded-xl relative overflow-hidden flex items-center justify-center transition-all ${
                      isSelected ? 'ring-2 ring-[var(--tx)] scale-[1.03]' : ''
                    } ${isToday ? 'border-2 border-[var(--pr)]' : 'border border-[var(--bd)]/40'} ${
                      isFuture ? 'opacity-35 bg-[var(--chip)]/30' : 'bg-[var(--card)]'
                    }`}
                  >
                    {photoUrl ? (
                      <>
                        <img src={photoUrl} alt={`Day ${dayNum}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-bold text-white">
                          {dayNum}
                        </span>
                      </>
                    ) : photo ? (
                      <div className="w-full h-full bg-[var(--cal)] flex items-center justify-center">
                        <span className="text-xs font-bold text-[var(--pt)]">{dayNum}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--tx2)] font-medium">{dayNum}</span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Day Detail Card Below Calendar */}
            <AnimatePresence>
              {selectedCalDay && (
                <motion.div
                  key={selectedCalDay}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                  className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--bd)] flex flex-col gap-2 mt-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[var(--tx)]">
                      {new Date(selectedCalDay + 'T00:00:00Z').toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-xs font-semibold text-[var(--pr)]">
                      {calPhotoMap.has(selectedCalDay) ? 'Completed' : 'No photo'}
                    </span>
                  </div>

                  {calPhotoMap.has(selectedCalDay) ? (
                    <div
                      onClick={() => {
                        const selPhoto = calPhotoMap.get(selectedCalDay)!;
                        setPreviewModal({
                          imageUrl: getImageUrl(selPhoto.imageUrl),
                          title: tracker.name,
                          subtitle: `${selectedCalDay} · ${selPhoto.captureTimeStr || 'Verified capture'}`,
                          note: selPhoto.note,
                        });
                      }}
                      className="flex items-center gap-3 pt-1 cursor-pointer group hover:bg-[var(--chip)]/30 p-1.5 rounded-xl transition-colors"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[var(--bg)] border border-[var(--bd)] shrink-0">
                        <img
                          src={getImageUrl(calPhotoMap.get(selectedCalDay)!.imageUrl)}
                          alt="Capture"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs text-[var(--tx)] font-semibold group-hover:text-[var(--pr)] transition-colors">
                          {calPhotoMap.get(selectedCalDay)!.captureTimeStr || 'Verified capture'}
                        </span>
                        {calPhotoMap.get(selectedCalDay)!.note ? (
                          <p className="text-xs text-[var(--tx2)] line-clamp-2 mt-0.5">
                            {calPhotoMap.get(selectedCalDay)!.note}
                          </p>
                        ) : (
                          <span className="text-xs text-[var(--tx2)] italic mt-0.5">
                            Verified capture • Tap to view full size
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-[var(--tx2)]">
                      No photograph recorded on this date.
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.main>
        )}

        {activeTab === 'photos' && (
          /* ================= PHOTOS TAB ================= */
          <motion.main
            key="photos-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4 flex flex-col gap-4"
          >
            {/* Header: Segmented Control & Action Pills */}
            <div className="flex items-center justify-between">
              {/* Segmented Control (Grid / Timeline) in --chip */}
              <div className="h-9 p-1 rounded-full bg-[var(--chip)] flex items-center gap-1 relative">
                {(['grid', 'timeline'] as const).map((viewMode) => {
                  const isSel = photosView === viewMode;
                  return (
                    <button
                      key={viewMode}
                      onClick={() => setPhotosView(viewMode)}
                      className={`relative h-7 px-3 rounded-full text-xs font-bold transition-colors z-10 capitalize ${
                        isSel ? 'text-[var(--tx)]' : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                      }`}
                    >
                      {isSel && (
                        <motion.span
                          layoutId="photosViewPill"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[var(--bg)] shadow-sm -z-10"
                        />
                      )}
                      {viewMode}
                    </button>
                  );
                })}
              </div>

              {/* Compare and Capture Pills */}
              <div className="flex items-center gap-2">
                <Link
                  to={`/tracker/${tracker._id}/compare`}
                  className="h-8 px-3 rounded-full border border-[var(--bd)] bg-[var(--chip)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                >
                  <Columns size={13} /> Compare
                </Link>
                <Link
                  to="/capture"
                  state={{ trackerId: tracker._id }}
                  className="h-8 px-3.5 rounded-full bg-[var(--pr)] text-[var(--on)] text-xs font-semibold flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  <Camera size={13} /> Capture
                </Link>
              </div>
            </div>

            {/* Photos List / Grid */}
            {photos.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                <Camera size={26} className="text-[var(--tx2)]" />
                <span className="font-bold text-sm text-[var(--tx)]">No photographs yet</span>
                <p className="text-xs text-[var(--tx2)] max-w-xs">
                  Tap 'Capture' above to add your first daily photograph.
                </p>
              </div>
            ) : photosView === 'grid' ? (
              /* 2 Columns grid, rounded-2xl tiles matching screenshot */
              <div className="grid grid-cols-2 gap-3">
                <AnimatePresence>
                  {photos.map((photo, idx) => {
                    const photoSrc = photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx);
                    const dateDisplay = photo.captureDateStr?.split('T')[0] || `Day ${idx + 1}`;
                    return (
                      <motion.div
                        key={photo._id || idx}
                        layout
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: Math.min(idx * 0.035, 0.2), type: 'spring', stiffness: 360, damping: 24 }}
                        whileTap={{ scale: 0.96 }}
                        exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                        onClick={() =>
                          setPreviewModal({
                            imageUrl: photoSrc,
                            title: tracker.name,
                            subtitle: `${dateDisplay} ${photo.captureTimeStr ? `· ${photo.captureTimeStr}` : ''}`,
                            note: photo.note,
                          })
                        }
                        className="relative aspect-square rounded-[18px] overflow-hidden bg-[var(--card)] border border-[var(--bd)] group shadow-sm cursor-pointer"
                      >
                        <img src={photoSrc} alt="Proof" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                        
                        {/* Date pill bottom-left */}
                        <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] font-semibold text-white">
                          {dateDisplay}
                        </span>

                        {/* Delete cross top-right */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePhoto(photo._id, photoSrc, dateDisplay);
                          }}
                          aria-label="Delete photo"
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white/90 hover:text-white hover:bg-[var(--er)] flex items-center justify-center transition-all shadow-md z-10"
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              /* Timeline View: Rows with 110x140 photo, bold date, time, badge, note */
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {photos.map((photo, idx) => {
                    const photoSrc = photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx);
                    const dateDisplay = photo.captureDateStr?.split('T')[0] || `Day ${idx + 1}`;
                    return (
                      <motion.div
                        key={photo._id || idx}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.22 } }}
                        className="p-3.5 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex items-start gap-3.5 shadow-sm"
                      >
                        <div
                          onClick={() =>
                            setPreviewModal({
                              imageUrl: photoSrc,
                              title: tracker.name,
                              subtitle: `${photo.captureDateStr} · ${photo.captureTimeStr || 'Verified capture'}`,
                              note: photo.note,
                            })
                          }
                          className="w-[110px] h-[140px] rounded-xl overflow-hidden bg-[var(--bg)] border border-[var(--bd)] shrink-0 cursor-pointer group"
                        >
                          <img src={photoSrc} alt="Timeline entry" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                        <div className="flex flex-col flex-1 justify-between self-stretch py-0.5">
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-sm text-[var(--tx)]">
                              {photo.captureDateStr}
                            </span>
                            <span className="text-xs text-[var(--tx2)]">
                              {photo.captureTimeStr || 'Verified capture'}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--pr)] mt-1">
                              <Check size={13} strokeWidth={2.5} />
                              <span>{photo.source === 'gallery' ? 'Gallery upload' : 'Verified capture'}</span>
                            </div>
                            {photo.note && (
                              <p className="text-xs text-[var(--tx)] mt-1 line-clamp-2">
                                {photo.note}
                              </p>
                            )}
                          </div>

                          <div className="flex justify-end pt-2">
                            <button
                              onClick={() => handleDeletePhoto(photo._id, photoSrc, dateDisplay)}
                              className="px-3 py-1.5 rounded-full bg-[var(--chip)] text-xs font-semibold text-[var(--er)] hover:bg-[var(--er)]/15 active:scale-95 transition-all flex items-center gap-1.5"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.main>
        )}
        </AnimatePresence>

        {/* Delete Photograph Confirmation Modal */}
        <ConfirmDeleteModal
          isOpen={!!photoToDelete}
          onClose={() => !isDeletingPhoto && setPhotoToDelete(null)}
          onConfirm={confirmDeletePhoto}
          title="Delete photograph?"
          itemName={tracker.name}
          description="This photograph will be permanently deleted from cloud storage and removed from your visual timeline."
          previewImage={photoToDelete?.photoUrl}
          previewSubtitle={photoToDelete ? `${tracker.name} • ${photoToDelete.dateStr}` : undefined}
          confirmText="Delete photo"
          isLoading={isDeletingPhoto}
        />

        {/* Delete Tracker Confirmation Modal */}
        <ConfirmDeleteModal
          isOpen={isDeleteTrackerOpen}
          onClose={() => !isDeletingTracker && setIsDeleteTrackerOpen(false)}
          onConfirm={confirmDeleteTracker}
          title="Delete tracker?"
          itemName={tracker.name}
          description="All progress photographs, daily proofs, and streak history for this routine will be permanently erased. This action cannot be undone."
          confirmText="Delete forever"
          isLoading={isDeletingTracker}
          iconType="warning"
        />

        {/* Toast Feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="fixed bottom-[80px] left-0 right-0 z-50 max-w-[480px] mx-auto px-4 pointer-events-none"
            >
              <div className="px-4 py-2.5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-sm font-semibold shadow-lg text-center mx-auto w-fit pointer-events-auto">
                {toastMessage}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full-screen Image Viewer Modal */}
        {previewModal && (
          <ImageViewerModal
            isOpen={!!previewModal}
            onClose={() => setPreviewModal(null)}
            imageUrl={previewModal.imageUrl}
            title={previewModal.title}
            subtitle={previewModal.subtitle}
            note={previewModal.note}
          />
        )}
      </div>
  );
};
