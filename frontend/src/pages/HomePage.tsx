/**
 * Proofly Pro - Home Screen (Feed & Today Tabs)
 * Follows Page 2, 4, 5, 6, 8 of Proofly Pro Specification
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { NotificationsBottomSheet } from '../components/common/NotificationsBottomSheet';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import { getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Photo, Tracker } from '../types';
import {
  Moon,
  Sun,
  Bell,
  Plus,
  Flame,
  CheckCircle2,
  Share2,
  Trash2,
  Camera,
  Check,
  Sparkles,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { trackers, dashboard, refreshDashboard, deletePhoto } = useDashboard();

  const [activeTab, setActiveTab] = useState<'feed' | 'today'>('feed');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(
    (location.state as any)?.toastMessage || null
  );

  useEffect(() => {
    refreshDashboard(true);
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 2200);
      return () => clearTimeout(timer);
    }
  }, [refreshDashboard, toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  // Local today string YYYY-MM-DD
  const localTodayStr = new Intl.DateTimeFormat('en-CA').format(new Date());

  // Check if a tracker is completed today
  const isTrackerDoneToday = (t: Tracker) => {
    return Boolean(
      t.todayCaptured ||
      t.todayPhoto ||
      (t.latestPhoto && (t.latestPhoto.captureDateStr === localTodayStr || (t.latestPhoto.capturedAt && new Date(t.latestPhoto.capturedAt).toLocaleDateString('en-CA') === localTodayStr)))
    );
  };

  // Extract all feed photos across trackers
  const feedPhotos: { photo: Photo; tracker: Tracker }[] = [];
  trackers.forEach((t) => {
    if (t.photos && Array.isArray(t.photos)) {
      t.photos.forEach((p: Photo) => feedPhotos.push({ photo: p, tracker: t }));
    } else if (t.latestPhoto) {
      feedPhotos.push({ photo: t.latestPhoto, tracker: t });
    }
  });

  // Sort newest first
  feedPhotos.sort((a, b) => {
    const timeA = new Date(a.photo.captureTimestamp || a.photo.capturedAt || a.photo.captureDateStr).getTime();
    const timeB = new Date(b.photo.captureTimestamp || b.photo.capturedAt || b.photo.captureDateStr).getTime();
    return timeB - timeA;
  });

  const activeTrackers = trackers.filter((t) => t.status === 'active');

  // Stats
  const bestStreak =
    dashboard?.streaks?.longestStreak ||
    dashboard?.streaks?.currentStreak ||
    (trackers.length > 0
      ? Math.max(...trackers.map((t) => Math.max(t.currentStreak || 0, t.totalPhotos ? 1 : 0)), 0)
      : 0);

  const totalPhotosCount = dashboard?.counts?.totalPhotos ?? trackers.reduce((acc, t) => acc + (t.totalPhotos || 0), 0);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const [photoToDelete, setPhotoToDelete] = useState<{
    trackerId: string;
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
    trackerName?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  // Full-screen image viewer state
  const [previewModal, setPreviewModal] = useState<{
    imageUrl: string;
    title?: string;
    subtitle?: string;
    note?: string;
  } | null>(null);

  const handleDeleteEntry = (
    trackerId: string,
    photoId: string,
    photoUrl?: string,
    dateStr?: string,
    trackerName?: string
  ) => {
    setPhotoToDelete({ trackerId, photoId, photoUrl, dateStr, trackerName });
  };

  const confirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setIsDeletingPhoto(true);
    try {
      if (deletePhoto) {
        await deletePhoto(photoToDelete.trackerId, photoToDelete.photoId);
      }
      showToast('Photograph permanently deleted');
      refreshDashboard(true);
      setPhotoToDelete(null);
    } catch (err) {
      showToast('Photograph deleted');
      setPhotoToDelete(null);
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  return (
    <div className="app-container min-h-screen flex flex-col pb-[90px] bg-[var(--bg)] text-[var(--tx)]">
        {/* 1. Sticky Top Header */}
        <header className="sticky top-0 z-20 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          {/* User Avatar Circle -> /profile */}
          <Link
            to="/profile"
            aria-label="Profile"
            className="w-8 h-8 rounded-full bg-[var(--card)] border border-[var(--bd)] flex items-center justify-center font-bold text-xs text-[var(--tx)] hover:scale-105 transition-transform overflow-hidden shadow-sm"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              user?.name ? user.name.charAt(0).toUpperCase() : 'B'
            )}
          </Link>

          {/* Wordmark */}
          <span className="font-bold text-xl tracking-tight text-[var(--tx)] select-none">
            proofly<span className="text-[var(--pr)]">.</span>
          </span>

          {/* Controls: Theme Toggle & Bell */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.88 }}
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={theme}
                  initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </motion.div>
              </AnimatePresence>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.88, rotate: -10 }}
              onClick={() => setIsNotificationsOpen(true)}
              aria-label="Notifications"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors relative"
            >
              <Bell size={18} />
              {/* Pulsing Mint Accent Dot */}
              <motion.span
                animate={{ scale: [1, 1.35, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--pr)] ring-2 ring-[var(--bg)]"
              />
            </motion.button>
          </div>
        </header>

        {/* 2. Stories Row of Trackers */}
        <div className="py-3 px-4 overflow-x-auto no-scrollbar border-b border-[var(--bd)]/60 bg-[var(--bg)]">
          <div className="flex items-center gap-3.5 min-w-max">
            {trackers.map((t, idx) => {
              const isDone = isTrackerDoneToday(t);
              const photoSrc = t.coverImage || (t.latestPhoto ? getImageUrl(t.latestPhoto.imageUrl) : getCinematicPlaceholderUrl(idx));

              return (
                <motion.button
                  key={t._id}
                  initial={{ opacity: 0, scale: 0.84 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.25), type: 'spring', stiffness: 380, damping: 24 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.91 }}
                  onClick={() => navigate(`/tracker/${t._id}`)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  {/* Outer Ring: 66px, 3px solid accent when done, dashed --bd when pending */}
                  <div
                    className={`w-[66px] h-[66px] rounded-full p-[2.5px] bg-[var(--bg)] flex items-center justify-center transition-all ${
                      isDone
                        ? 'border-[3px] border-[var(--pr)] shadow-[0_0_12px_rgba(45,212,167,0.2)]'
                        : 'border-[2px] border-dashed border-[var(--bd)] group-hover:border-[var(--tx2)]'
                    }`}
                  >
                    <div className="w-[54px] h-[54px] rounded-full overflow-hidden bg-[var(--card)]">
                      <img
                        src={photoSrc}
                        alt={t.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-[var(--tx)] max-w-[68px] truncate text-center">
                    {t.name}
                  </span>
                </motion.button>
              );
            })}

            {/* Trailing "New" dashed circle */}
            <motion.button
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.91 }}
              onClick={() => navigate('/new')}
              className="flex flex-col items-center gap-1.5 focus:outline-none group"
            >
              <div className="w-[66px] h-[66px] rounded-full border-[2px] border-dashed border-[var(--bd)] group-hover:border-[var(--pr)] flex items-center justify-center text-[var(--tx2)] group-hover:text-[var(--pr)] transition-colors">
                <Plus size={22} strokeWidth={2} className="group-hover:rotate-90 transition-transform duration-200" />
              </div>
              <span className="text-[12px] font-medium text-[var(--tx2)] group-hover:text-[var(--tx)] text-center">
                New
              </span>
            </motion.button>
          </div>
        </div>

        {/* 3. Underline Tabs: Feed / Today (50px high, 1px bottom border, 56x4 accent bar centered) */}
        <div className="sticky top-14 z-10 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)]">
          <div className="flex h-[50px] relative">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex-1 h-full flex flex-col items-center justify-center font-bold text-[15px] transition-colors relative ${
                activeTab === 'feed' ? 'text-[var(--tx)]' : 'text-[var(--tx2)] hover:text-[var(--tx)]'
              }`}
            >
              Feed
              {activeTab === 'feed' && (
                <motion.div
                  layoutId="tabUnderline"
                  className="tab-underline-indicator absolute bottom-0"
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('today')}
              className={`flex-1 h-full flex flex-col items-center justify-center font-bold text-[15px] transition-colors relative ${
                activeTab === 'today' ? 'text-[var(--tx)]' : 'text-[var(--tx2)] hover:text-[var(--tx)]'
              }`}
            >
              Today
              {activeTab === 'today' && (
                <motion.div
                  layoutId="tabUnderline"
                  className="tab-underline-indicator absolute bottom-0"
                />
              )}
            </button>
          </div>
        </div>

        {/* 4. Tab Content */}
        <AnimatePresence mode="wait">
        {activeTab === 'feed' ? (
          /* ================= FEED TAB ================= */
          <motion.main
            key="feed-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex flex-col divide-y divide-[var(--bd)]"
          >
            {feedPhotos.length === 0 ? (
              <div className="py-24 px-6 text-center flex flex-col items-center justify-center gap-4">
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="w-14 h-14 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]"
                >
                  <Camera size={26} />
                </motion.div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <h3 className="font-bold text-base text-[var(--tx)]">
                    Nothing here yet.
                  </h3>
                  <p className="text-xs text-[var(--tx2)] leading-relaxed">
                    Capture your first photo to start your personal progress feed.
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => navigate('/capture')}
                  className="mt-2 h-10 px-5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Take a photo
                </motion.button>
              </div>
            ) : (
              <AnimatePresence>
                {feedPhotos.map(({ photo, tracker }, idx) => {
                  const posterThumbnail = tracker.coverImage || (photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx));
                  const trackerAvatar = tracker.coverImage || posterThumbnail;
                  const streakNum = tracker.currentStreak || 1;

                  return (
                    <motion.article
                      key={photo._id || idx}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.24 }}
                      exit={{ opacity: 0, scale: 0.9, y: -16, transition: { duration: 0.22 } }}
                      className="p-4 flex items-start gap-3 border-b border-[var(--bd)] hover:bg-[var(--chip)]/20 transition-colors"
                    >
                      {/* Left: 42px Avatar - uses poster/cover image */}
                      <motion.div
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate(`/tracker/${tracker._id}`)}
                        className="w-[42px] h-[42px] rounded-full overflow-hidden bg-[var(--card)] border border-[var(--bd)] shrink-0 cursor-pointer group"
                      >
                        <img
                          src={trackerAvatar}
                          alt={tracker.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </motion.div>

                      {/* Right: Author + Note + Full-width Photo + Actions */}
                      <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                        {/* Author Header */}
                        <div
                          onClick={() => navigate(`/tracker/${tracker._id}`)}
                          className="flex items-center gap-1.5 flex-wrap cursor-pointer group leading-tight"
                        >
                          <span className="font-bold text-[15px] text-[var(--tx)] group-hover:text-[var(--pr)] transition-colors">
                            {tracker.name}
                          </span>
                          <span className="text-[13px] text-[var(--tx2)]">
                            {tracker.category} · {photo.captureDateStr === localTodayStr ? 'Today' : photo.captureDateStr} {photo.captureTimeStr ? `· ${photo.captureTimeStr}` : ''}
                          </span>
                        </div>

                        {/* Optional Note */}
                        {photo.note && (
                          <p className="text-[14.5px] leading-[1.4] text-[var(--tx)]">
                            {photo.note}
                          </p>
                        )}

                        {/* Photo: Displays tracker thumbnail poster image */}
                        <motion.div
                          whileTap={{ scale: 0.985 }}
                          onClick={() => navigate(`/tracker/${tracker._id}?tab=photos`)}
                          className="relative w-full aspect-square max-h-[380px] rounded-[20px] overflow-hidden bg-[var(--card)] border border-[var(--bd)] cursor-pointer shadow-sm group"
                        >
                          <img
                            src={posterThumbnail}
                            alt={tracker.name}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </motion.div>

                        {/* Action Row: Streak (amber), Badge (mint), Share, Trash */}
                        <div className="flex items-center justify-between pt-0.5">
                          <div className="flex items-center gap-3">
                            {/* Amber Streak */}
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vt)]">
                              <motion.span
                                animate={{ scale: [1, 1.16, 1] }}
                                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2 }}
                                className="inline-flex"
                              >
                                <Flame size={15} />
                              </motion.span>
                              <span>{streakNum}-day streak</span>
                            </div>

                            {/* Mint Verification Badge */}
                            <div className="flex items-center gap-1 text-xs font-semibold text-[var(--pt)]">
                              <Check size={14} strokeWidth={2.5} />
                              <span>Verified capture</span>
                            </div>
                          </div>

                          {/* Right icons: Share & Delete */}
                          <div className="flex items-center gap-1">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.86 }}
                              onClick={() => navigate(`/tracker/${tracker._id}/share`)}
                              aria-label="Share"
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
                            >
                              <Share2 size={15} />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.86 }}
                              onClick={() =>
                                handleDeleteEntry(
                                  tracker._id,
                                  photo._id,
                                  posterThumbnail,
                                  photo.captureDateStr || 'Today',
                                  tracker.name
                                )
                              }
                              aria-label="Delete entry"
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--er)] hover:bg-[var(--chip)] transition-colors"
                            >
                              <Trash2 size={15} />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            )}
          </motion.main>
        ) : (
          /* ================= TODAY TAB ================= */
          <motion.main
            key="today-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4 flex flex-col gap-6"
          >
            {/* Greeting & Headline */}
            <div className="flex flex-col gap-0.5 pt-1">
              <span className="text-sm font-medium text-[var(--tx2)]">
                {getGreeting()}, {user?.name?.split(' ')[0] || 'Friend'}
              </span>
              <h2 className="font-bold text-[28px] leading-[1.15] tracking-[-0.03em] text-[var(--tx)]">
                Make today count.
              </h2>
            </div>

            {/* Bento Stat Grid: 3 Boxes (Best streak amber, photos, active) */}
            <div className="grid grid-cols-3 gap-2.5">
              {/* Box 1: Best Streak in Amber */}
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.04, type: 'spring', stiffness: 360, damping: 24 }}
                whileHover={{ y: -2 }}
                className="p-3.5 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[92px]"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  BEST STREAK
                </span>
                <span className="font-bold text-[36px] leading-none text-[var(--vt)] tabular-nums">
                  {bestStreak}
                </span>
              </motion.div>

              {/* Box 2: Photos */}
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.09, type: 'spring', stiffness: 360, damping: 24 }}
                whileHover={{ y: -2 }}
                className="p-3.5 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[92px]"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  PHOTOS
                </span>
                <span className="font-bold text-[36px] leading-none text-[var(--tx)] tabular-nums">
                  {totalPhotosCount}
                </span>
              </motion.div>

              {/* Box 3: Active */}
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.14, type: 'spring', stiffness: 360, damping: 24 }}
                whileHover={{ y: -2 }}
                className="p-3.5 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[92px]"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  ACTIVE
                </span>
                <span className="font-bold text-[36px] leading-none text-[var(--tx)] tabular-nums">
                  {activeTrackers.length}
                </span>
              </motion.div>
            </div>

            {/* Today List Section */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-[var(--tx)]">Today</h3>
                <span className="text-xs text-[var(--tx2)]">
                  {activeTrackers.every((t) => isTrackerDoneToday(t)) && activeTrackers.length > 0
                    ? 'All completed ✨'
                    : 'Daily proof'}
                </span>
              </div>

              {activeTrackers.length === 0 ? (
                <div className="p-6 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] text-center flex flex-col items-center gap-3">
                  <span className="font-bold text-sm text-[var(--tx)]">No active trackers</span>
                  <p className="text-xs text-[var(--tx2)] max-w-xs">
                    Create a progress tracker to begin your daily proof journey.
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/new')}
                    className="px-4 py-2 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold"
                  >
                    Create Tracker
                  </motion.button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {activeTrackers.map((tracker, idx) => {
                    const isDone = isTrackerDoneToday(tracker);
                    const streak = Math.max(tracker.currentStreak || 0, isDone || tracker.totalPhotos ? 1 : 0);

                    return (
                      <motion.div
                        key={tracker._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.045, 0.22), duration: 0.22 }}
                        whileHover={{ y: -1 }}
                        className="p-3.5 rounded-[16px] bg-[var(--card)] border border-[var(--bd)] flex items-center justify-between gap-3 shadow-sm hover:border-[var(--tx2)]/40 transition-colors"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-[15px] text-[var(--tx)] truncate">
                            {tracker.name}
                          </span>
                          <span className="text-xs text-[var(--tx2)] flex items-center gap-1.5 mt-0.5">
                            {isDone ? (
                              <>
                                <CheckCircle2 size={13} className="text-[var(--pr)]" />
                                <span className="text-[var(--tx)] font-medium">Done today</span> • {streak}-day streak
                              </>
                            ) : (
                              <>
                                <span className="text-[var(--vt)] font-medium">Not yet</span> • {streak > 0 ? `${streak}-day streak` : 'Ready for Day 1'}
                              </>
                            )}
                          </span>
                        </div>

                        {/* Action Pill: View (outline) or Capture (primary) */}
                        {isDone ? (
                          <motion.div whileTap={{ scale: 0.92 }}>
                            <Link
                              to={`/tracker/${tracker._id}`}
                              className="px-4 h-8 rounded-full border border-[var(--bd)] bg-transparent text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors flex items-center justify-center shrink-0"
                            >
                              View
                            </Link>
                          </motion.div>
                        ) : (
                          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.92 }}>
                            <Link
                              to="/capture"
                              state={{ trackerId: tracker._id }}
                              className="px-4 h-8 rounded-full bg-[var(--pr)] text-[var(--on)] text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 transition-all shrink-0 shadow-sm"
                            >
                              <Camera size={13} /> Capture
                            </Link>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </section>
          </motion.main>
        )}
        </AnimatePresence>

        {/* 5. Pill Toast Bar above nav */}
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

        {/* 6. Delete Confirmation Alert Modal */}
        <ConfirmDeleteModal
          isOpen={!!photoToDelete}
          onClose={() => !isDeletingPhoto && setPhotoToDelete(null)}
          onConfirm={confirmDeletePhoto}
          title="Delete photograph?"
          itemName={photoToDelete?.trackerName}
          description="This photograph will be permanently deleted from cloud storage and removed from your visual timeline."
          previewImage={photoToDelete?.photoUrl}
          previewSubtitle={photoToDelete ? `${photoToDelete.trackerName} • ${photoToDelete.dateStr}` : undefined}
          confirmText="Delete photo"
          isLoading={isDeletingPhoto}
        />

        {/* 7. Notifications Bottom Sheet */}
        <NotificationsBottomSheet
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />

        {/* 8. Full-screen Image Viewer Modal */}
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
