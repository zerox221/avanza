import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { Tracker, Photo } from '../types';
import { MonthlyHeatmap } from '../components/heatmap/MonthlyHeatmap';
import { IllustratedPlaceholder } from '../components/common/IllustratedPlaceholder';
import { PhotoDetailModal } from '../components/common/PhotoDetailModal';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { AvanzaLoadingScreen } from '../components/common/AvanzaLoadingScreen';
import {
  ArrowLeft,
  Share2,
  MoreVertical,
  Flame,
  Camera,
  Columns,
  CheckCircle2,
  Check,
  Trash2,
  Clock,
  Sparkles,
  Play,
  Pause,
  Edit2,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';

export const TrackerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deleteTracker, refreshDashboard } = useDashboard();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [journalView, setJournalView] = useState<'grid' | 'timeline'>('grid');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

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
  }, [id, refreshKey]);

  // Sticky top bar trigger after ~250px scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 240);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleStatus = async () => {
    if (!tracker) return;
    const next = tracker.status === 'paused' ? 'active' : 'paused';
    try {
      await api.updateTrackerStatus(tracker._id, next);
      setTracker({ ...tracker, status: next });
      setIsMoreMenuOpen(false);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleConfirmDeleteTracker = async () => {
    if (!tracker) return;
    setIsDeleting(true);
    try {
      await deleteTracker(tracker._id);
      setIsDeleteModalOpen(false);
      navigate('/progress');
    } catch (err) {
      console.error('Failed to delete tracker:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmDeletePhoto = async () => {
    if (!id || !photoToDelete) return;
    setIsDeletingPhoto(true);
    try {
      await api.deletePhoto(id, photoToDelete._id);
      setPhotos((prev) => prev.filter((p) => p._id !== photoToDelete._id));
      setRefreshKey((k) => k + 1);
      refreshDashboard(true);
      if (selectedPhoto?._id === photoToDelete._id) {
        setSelectedPhoto(null);
      }
      setPhotoToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete photo:', err);
      alert(err.message || 'Failed to delete photograph.');
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  if (loading && !tracker) {
    return <AvanzaLoadingScreen message="Loading your progress journey..." />;
  }

  if (!tracker) {
    return (
      <div className="app-container p-6 text-center flex flex-col items-center justify-center min-h-screen gap-4">
        <span className="text-base text-[var(--tx)] font-sora font-bold">Tracker not found</span>
        <Link to="/progress" className="px-5 py-2.5 rounded-xl bg-[var(--pr)] text-white text-xs font-semibold">
          Back to Progress
        </Link>
      </div>
    );
  }

  // Badges logic (7, 14, 30, 60, 100 days)
  // Ensure that if this tracker has at least 1 photo, streak is at least 1 (Day 1 counts)!
  const totalPhotosCount = photos.length > 0 ? photos.length : (tracker.totalPhotos || 0);
  const hasPhotos = totalPhotosCount > 0 || Boolean(tracker.todayCaptured) || Boolean(tracker.todayPhoto) || Boolean(tracker.latestPhoto);
  const localTodayStr = new Intl.DateTimeFormat('en-CA').format(new Date());

  const computedStreakFromPhotos = React.useMemo(() => {
    if (!photos || photos.length === 0) return 0;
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
    return Math.max(streak, photos.length > 0 ? 1 : 0);
  }, [photos, localTodayStr]);

  const isCapturedToday = Boolean(
    tracker.todayCaptured ||
    tracker.todayPhoto ||
    (hasPhotos && photos.some((p) => p.captureDateStr === localTodayStr || (p.capturedAt && new Date(p.capturedAt).toLocaleDateString('en-CA') === localTodayStr)))
  );

  const currentStreak = hasPhotos
    ? Math.max(tracker.currentStreak || 0, computedStreakFromPhotos, 1)
    : 0;
  const longestStreak = hasPhotos
    ? Math.max(tracker.longestStreak || 0, currentStreak, 1)
    : 0;
  const badgeMilestones = [7, 14, 30, 60, 100];
  const nextBadge = badgeMilestones.find((b) => b > currentStreak) || 200;
  const prevBadge = [...badgeMilestones].reverse().find((b) => b <= currentStreak) || 0;
  const streakProgress = Math.min(
    100,
    Math.round(((currentStreak - prevBadge) / (nextBadge - prevBadge)) * 100)
  );

  // 8-week bars logic: compute rolling 7-day counts for last 8 weeks
  const eightWeekBars = Array.from({ length: 8 }).map((_, wIndex) => {
    const endDaysAgo = (7 - wIndex) * 7;
    const startDaysAgo = endDaysAgo + 7;
    const nowTime = new Date().getTime();
    const count = photos.filter((p) => {
      const pTime = new Date(p.captureDateStr + 'T00:00:00').getTime();
      const diffDays = Math.floor((nowTime - pTime) / (1000 * 60 * 60 * 24));
      return diffDays >= endDaysAgo && diffDays < startDaysAgo;
    }).length;

    const labelDate = new Date();
    labelDate.setDate(labelDate.getDate() - endDaysAgo);
    const label = `${labelDate.getMonth() + 1}/${labelDate.getDate()}`;

    return {
      weekIndex: wIndex,
      count: Math.min(7, count),
      isCurrentWeek: wIndex === 7,
      label,
    };
  });

  const latestPhotoUrl = tracker.latestPhoto ? getImageUrl(tracker.latestPhoto.imageUrl) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="app-container flex flex-col pb-[110px] min-h-screen"
    >
      {/* 2. Sticky Tracker Bar pinned to top on scroll */}
      {showStickyBar && (
        <div className="fixed top-0 left-0 right-0 z-50 max-w-[480px] mx-auto h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between shadow-md animate-fade-in">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/progress"
              aria-label="Back"
              className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors shrink-0"
            >
              <ArrowLeft size={16} />
            </Link>
            <span className="font-sora font-bold text-sm text-[var(--tx)] truncate">
              {tracker.name}
            </span>
          </div>

          <Link
            to={`/tracker/${tracker._id}/share`}
            className="px-3.5 py-1.5 rounded-full bg-[#C6F04A] text-[#101114] text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-sm shrink-0 flex items-center gap-1"
          >
            <Share2 size={13} /> Share
          </Link>
        </div>
      )}

      {/* 1. Tracker Hero: 310px tall photo with rounded bottom 32px */}
      <div className="relative w-full h-[310px] rounded-b-[32px] overflow-hidden bg-[var(--hero)] shadow-xl">
        {latestPhotoUrl ? (
          <img src={latestPhotoUrl} alt={tracker.name} className="w-full h-full object-cover" />
        ) : (
          <IllustratedPlaceholder paletteIndex={1} className="w-full h-full object-cover" />
        )}

        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/30" />

        {/* Top Controls Overlay */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
          <Link
            to="/progress"
            aria-label="Back"
            className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/65 transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>

          <div className="flex items-center gap-2 relative">
            <Link
              to={`/edit/${tracker._id}`}
              aria-label="Edit Tracker"
              className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/65 transition-colors"
            >
              <Edit2 size={18} />
            </Link>

            <button
              onClick={() => setIsMoreMenuOpen((v) => !v)}
              aria-label="More options"
              className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/65 transition-colors"
            >
              <MoreVertical size={18} />
            </button>

            {/* More Menu Dropdown */}
            {isMoreMenuOpen && (
              <div className="absolute right-0 top-12 w-48 rounded-2xl bg-[var(--card)] border border-[var(--bd)] shadow-2xl p-2 z-50 flex flex-col gap-1 animate-fade-in">
                <button
                  onClick={handleToggleStatus}
                  className="w-full px-3 py-2 text-left text-xs font-semibold rounded-lg text-[var(--tx)] hover:bg-[var(--chip)] flex items-center gap-2"
                >
                  {tracker.status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                  {tracker.status === 'paused' ? 'Resume Tracker' : 'Pause Tracker'}
                </button>

                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsDeleteModalOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-semibold rounded-lg text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                >
                  <Trash2 size={14} />
                  Delete Tracker
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hero Bottom Text */}
        <div className="absolute bottom-5 inset-x-5 text-white flex flex-col gap-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C6F04A]">
            {tracker.category} • Since {new Date(tracker.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
          <h1 className="font-sora font-bold text-[32px] leading-tight tracking-[-0.02em]">
            {tracker.name}
          </h1>
          {tracker.description && (
            <p className="text-xs text-white/80 line-clamp-2 max-w-sm mt-0.5">
              {tracker.description}
            </p>
          )}
        </div>
      </div>

      {/* Main Content Sections */}
      <main className="px-5 py-6 flex flex-col gap-7">
        {/* 3. Streak Card */}
        <section className="p-5 rounded-[24px] bg-[var(--card)] border border-[var(--bd)] shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[var(--tint)] flex items-center justify-center text-[var(--vt)]">
                <Flame size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                  CURRENT STREAK
                </span>
                <span className="font-sora font-bold text-2xl text-[var(--tx)]">
                  {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>

            <span className="text-xs font-semibold text-[var(--vt)]">
              Next badge: {nextBadge}d
            </span>
          </div>

          {/* Progress Bar to next badge */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="w-full h-2 rounded-full bg-[var(--chip)] overflow-hidden">
              <div
                className="h-full bg-[var(--pr)] rounded-full transition-all duration-500"
                style={{ width: `${streakProgress}%` }}
              />
            </div>
            <span className="text-[11px] text-[var(--tx2)]">
              {currentStreak >= nextBadge
                ? 'Milestone achieved!'
                : `${nextBadge - currentStreak} days until ${nextBadge}-day badge`}
            </span>
          </div>
        </section>

        {/* 4. 2x2 Stat Grid: Longest streak, Total completed, Consistency %, This month */}
        <section className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[90px]">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
              LONGEST
            </span>
            <span className="font-sora font-bold text-[26px] text-[var(--tx)] leading-none mt-2">
              {longestStreak}
            </span>
          </div>

          <div className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[90px]">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
              TOTAL
            </span>
            <span className="font-sora font-bold text-[26px] text-[var(--tx)] leading-none mt-2">
              {photos.length}
            </span>
          </div>

          <div className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[90px]">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
              CONSISTENCY
            </span>
            <span className="font-sora font-bold text-[26px] text-[var(--tx)] leading-none mt-2">
              {tracker.completionRate ?? 100}%
            </span>
          </div>

          <div className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex flex-col justify-between min-h-[90px]">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
              THIS MONTH
            </span>
            <span className="font-sora font-bold text-[26px] text-[var(--tx)] leading-none mt-2">
              {photos.filter(p => p.captureDateStr?.startsWith(new Date().toISOString().slice(0, 7))).length}/
              {new Date().getDate()}
            </span>
          </div>
        </section>

        {/* 5. Share Button (Lime with Carbon text) */}
        <Link
          to={`/tracker/${tracker._id}/share`}
          className="h-[52px] rounded-xl bg-[#C6F04A] text-[#101114] text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#C6F04A]/20 hover:scale-[1.01] active:scale-95 transition-all"
        >
          <Share2 size={18} /> Share streak card
        </Link>

        {/* 6. 8-Week Bars */}
        <section className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--tx2)]">
            Last 8 weeks
          </span>
          <div className="p-4 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] flex items-end justify-between gap-2 h-32 pt-6">
            {eightWeekBars.map((bar) => {
              const heightPct = Math.max(12, Math.round((bar.count / 7) * 100));
              return (
                <div key={bar.weekIndex} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      bar.isCurrentWeek ? 'bg-[var(--pr)]' : 'bg-[var(--done)]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${bar.count}/7 days completed`}
                  />
                  <span className="text-[10px] text-[var(--tx2)] font-mono leading-none">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Badges (7, 14, 30, 60, 100 days) */}
        <section className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--tx2)]">
            Milestone Badges
          </span>
          <div className="flex items-center justify-between gap-2 px-1">
            {badgeMilestones.map((milestone) => {
              const isEarned = longestStreak >= milestone;
              return (
                <div key={milestone} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-sora font-bold text-sm transition-all ${
                      isEarned
                        ? 'bg-[var(--pr)] text-white shadow-md shadow-[var(--pr)]/30'
                        : 'border-2 border-dashed border-[var(--bd)] text-[var(--tx2)]'
                    }`}
                  >
                    {milestone}
                  </div>
                  <span className="text-[10px] text-[var(--tx2)] font-medium">
                    {milestone}d
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Month Calendar */}
        <section className="p-5 rounded-[24px] bg-[var(--card)] border border-[var(--bd)] shadow-sm">
          <MonthlyHeatmap
            trackerId={tracker._id}
            onSelectPhoto={(photo) => setSelectedPhoto(photo)}
            refreshTrigger={refreshKey}
          />
        </section>

        {/* 9. Photo Journal (Segmented control Grid / Timeline) */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sora font-bold text-xl text-[var(--tx)]">Photo journal</h2>

            {/* Segmented Control */}
            <div className="p-0.5 rounded-xl bg-[var(--chip)] flex items-center border border-[var(--bd)]">
              <button
                onClick={() => setJournalView('grid')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  journalView === 'grid'
                    ? 'bg-[var(--pr)] text-white shadow-sm'
                    : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setJournalView('timeline')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  journalView === 'timeline'
                    ? 'bg-[var(--pr)] text-white shadow-sm'
                    : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                }`}
              >
                Timeline
              </button>
            </div>
          </div>

          {/* Action Row: Capture Today & Compare */}
          <div className="grid grid-cols-2 gap-3">
            {isCapturedToday ? (
              <div className="h-11 rounded-xl bg-[#C6F04A]/15 border border-[#C6F04A]/30 text-[#C6F04A] text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm">
                <Check size={16} /> Captured today ✓
              </div>
            ) : (
              <Link
                to="/capture"
                state={{ trackerId: tracker._id }}
                className="h-11 rounded-xl bg-[var(--pr)] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[var(--pr)]/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Camera size={15} /> Capture today
              </Link>
            )}

            <Link
              to={`/tracker/${tracker._id}/compare`}
              className="h-11 rounded-xl bg-[var(--chip)] text-[var(--tx)] border border-[var(--bd)] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--bd)] transition-colors"
            >
              <Columns size={15} /> Compare proof
            </Link>
          </div>

          {/* Journal Entries */}
          {photos.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3 bg-[var(--card)] rounded-2xl border border-[var(--bd)] p-6">
              <Camera size={28} className="text-[var(--tx2)]" />
              <span className="font-sora font-bold text-sm text-[var(--tx)]">
                No photographs captured yet
              </span>
              <p className="text-xs text-[var(--tx2)] max-w-xs">
                Tap 'Capture today' above to snap today's live camera evidence.
              </p>
            </div>
          ) : journalView === 'grid' ? (
            /* Grid View: 2 columns, 170px tiles */
            <div className="grid grid-cols-2 gap-3">
              {photos.map((photo) => (
                <div
                  key={photo._id}
                  className="rounded-2xl bg-[var(--card)] border border-[var(--bd)] overflow-hidden shadow-sm flex flex-col group relative"
                >
                  <div
                    onClick={() => setSelectedPhoto(photo)}
                    className="h-[170px] relative cursor-pointer overflow-hidden bg-black/40"
                  >
                    <img
                      src={getImageUrl(photo.imageUrl)}
                      alt={`Day ${photo.dayNumber}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Day Pill */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-white font-mono">
                      Day {photo.dayNumber}
                    </div>

                    {/* Verified vs Gallery Badge */}
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-bold text-[#C6F04A] flex items-center gap-0.5">
                      {photo.source === 'gallery' ? (
                        <>
                          <UploadCloud size={10} /> Gallery
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={10} /> Verified
                        </>
                      )}
                    </div>
                  </div>

                  {/* Tile Footer */}
                  <div className="p-3 flex items-center justify-between">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] font-bold text-[var(--tx)] font-mono">
                        {photo.captureDateStr}
                      </span>
                      <span className="text-[10px] text-[var(--tx2)]">
                        {photo.captureTimeStr}
                      </span>
                    </div>

                    <button
                      onClick={() => setPhotoToDelete(photo)}
                      aria-label="Delete entry"
                      className="w-7 h-7 rounded-lg text-[var(--tx2)] hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Timeline View */
            <div className="flex flex-col gap-3">
              {photos.map((photo) => (
                <div
                  key={photo._id}
                  className="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--bd)] flex items-center gap-4 shadow-sm"
                >
                  <div
                    onClick={() => setSelectedPhoto(photo)}
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 cursor-pointer border border-[var(--bd)] group"
                  >
                    <img
                      src={getImageUrl(photo.imageUrl)}
                      alt={`Day ${photo.dayNumber}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>

                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--pr)] font-mono">
                        Day {photo.dayNumber}
                      </span>
                      <span className="text-[10px] text-[var(--tx2)]">
                        {photo.captureDateStr} • {photo.captureTimeStr}
                      </span>
                    </div>
                    {photo.note ? (
                      <p className="text-xs text-[var(--tx)] line-clamp-2 mt-1">
                        {photo.note}
                      </p>
                    ) : (
                      <span className="text-xs text-[var(--tx2)] italic mt-1">
                        Verified capture • No notes
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => setPhotoToDelete(photo)}
                    aria-label="Delete"
                    className="w-8 h-8 rounded-lg text-[var(--tx2)] hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          trackerId={id}
          onClose={() => setSelectedPhoto(null)}
          onNoteUpdated={() => setRefreshKey((k) => k + 1)}
          onDeletePhoto={(photoId) => {
            const p = photos.find((item) => item._id === photoId) || selectedPhoto;
            if (p) setPhotoToDelete(p);
          }}
        />
      )}

      {/* Photo Delete Confirmation Alert Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(photoToDelete)}
        title="Delete Photograph"
        itemName={photoToDelete ? `Day ${photoToDelete.dayNumber} Photograph (${photoToDelete.captureDateStr})` : 'Photograph'}
        itemType="photo"
        warningText="Permanently erase this progress photograph from your visual journal and from Cloudinary. This action cannot be undone."
        isDeleting={isDeletingPhoto}
        onClose={() => !isDeletingPhoto && setPhotoToDelete(null)}
        onConfirm={handleConfirmDeletePhoto}
      />

      {/* Tracker Delete Confirmation Alert Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        title="Delete Progress Tracker"
        itemName={tracker?.name || ''}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDeleteTracker}
        onClose={() => !isDeleting && setIsDeleteModalOpen(false)}
      />
    </motion.div>
  );
};
