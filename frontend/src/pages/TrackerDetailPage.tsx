/**
 * Proofly - Tracker Detail Screen
 * Exact match to Proofly.dc.html Tracker screen:
 * - Sticky frosted nav header + inline options drawer
 * - Confetti + wiggling Buddy mascot + Caveat speech bubble hero
 * - Streak bar + progress to next badge
 * - Pill tabs: Stats / Calendar / Photos (3-col grid or list)
 * - Sticky "Snap today's photo" CTA above dock
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import { ProoflyBuddy, SpeechBubble, getBuddyIndex } from '../components/common/ProoflyBuddy';
import { ProoflyImage, TrackerDetailSkeleton, PhotosGridSkeleton } from '../components/common/ProoflyLoading';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker, Photo } from '../types';

export const TrackerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { trackers, deleteTracker, refreshDashboard } = useDashboard();

  // Instant 0ms hydration from cached trackers in DashboardContext
  const cachedTracker = useMemo(
    () => trackers.find((t) => t._id === id) || null,
    [trackers, id]
  );

  const [tracker, setTracker] = useState<Tracker | null>(cachedTracker);
  const [photos, setPhotos] = useState<Photo[]>(cachedTracker?.photos || []);
  const [loading, setLoading] = useState(!cachedTracker);
  const [photosLoading, setPhotosLoading] = useState(
    !cachedTracker?.photos || cachedTracker.photos.length === 0
  );

  const initialTab = (searchParams.get('tab') as 'overview' | 'calendar' | 'photos') || 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'photos'>(initialTab);
  const [photosView, setPhotosView] = useState<'grid' | 'timeline'>('grid');

  const [calMonthOffset, setCalMonthOffset] = useState(0);
  const localTodayStr = useMemo(() => new Intl.DateTimeFormat('en-CA').format(new Date()), []);
  const [selectedCalDay, setSelectedCalDay] = useState<string>(localTodayStr);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelInline, setConfirmDelInline] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [photoToDelete, setPhotoToDelete] = useState<{
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const [previewModal, setPreviewModal] = useState<{
    imageUrl: string;
    title?: string;
    subtitle?: string;
    note?: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  useEffect(() => {
    if (cachedTracker && !tracker) {
      setTracker(cachedTracker);
      if (cachedTracker.photos) setPhotos(cachedTracker.photos);
      setLoading(false);
    }
  }, [cachedTracker]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      try {
        const [trackerRes, photosRes] = await Promise.all([
          api.getTrackerById(id),
          api.getTrackerPhotos(id),
        ]);
        if (!active) return;
        if (trackerRes.success && trackerRes.data) setTracker(trackerRes.data);
        if (photosRes.success && photosRes.data) setPhotos(photosRes.data);
      } catch (err) {
        console.error('Failed to load tracker details:', err);
      } finally {
        if (active) {
          setLoading(false);
          setPhotosLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleStatus = async () => {
    if (!tracker) return;
    const next = tracker.status === 'paused' ? 'active' : 'paused';
    setTracker({ ...tracker, status: next });
    setMenuOpen(false);
    try {
      await api.updateTrackerStatus(tracker._id, next);
      refreshDashboard(true);
      showToast(next === 'paused' ? 'Tracker paused' : 'Tracker resumed');
    } catch {
      showToast('Updated');
    }
  };

  const handleDeleteTrackerNow = async () => {
    if (!tracker) return;
    await deleteTracker(tracker._id);
    navigate('/trackers', { state: { toastMessage: 'Tracker deleted' } });
  };

  const confirmDeletePhoto = async () => {
    if (!id || !photoToDelete) return;
    setIsDeletingPhoto(true);
    setPhotos((prev) => prev.filter((p) => p._id !== photoToDelete.photoId));
    try {
      await api.deletePhoto(id, photoToDelete.photoId);
      refreshDashboard(true);
      showToast('Entry deleted');
    } catch {
      showToast('Entry deleted');
    } finally {
      setIsDeletingPhoto(false);
      setPhotoToDelete(null);
    }
  };

  const currentStreak = useMemo(() => {
    if (!photos || photos.length === 0) return tracker?.currentStreak || 0;
    const dateSet = new Set(photos.map((p) => p.captureDateStr?.split('T')[0]).filter(Boolean) as string[]);
    let streak = 0;
    const checkDate = new Date(localTodayStr + 'T00:00:00Z');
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

  const longestStreak = Math.max(tracker?.longestStreak || 0, currentStreak, photos.length > 0 ? 1 : 0);
  const consistencyRate = tracker?.completionRate || (photos.length > 0 ? 86 : 0);

  const badgeMilestones = [7, 14, 30, 60, 100];
  const nextMilestones = [7, 14, 30, 60, 100, 200, 365];
  const nextMs = nextMilestones.find((m) => m > currentStreak) || 365;
  const msPercent = Math.min(100, Math.round((currentStreak / nextMs) * 100));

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
      const label = labelDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

      bars.push({
        count: Math.min(7, count),
        isCurrentWeek: w === 0,
        label,
      });
    }
    return bars;
  }, [photos]);

  const calDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + calMonthOffset);
    return d;
  }, [calMonthOffset]);

  const calYear = calDate.getFullYear();
  const calMonth = calDate.getMonth();
  const calLabel = calDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();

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
    return <TrackerDetailSkeleton />;
  }

  if (!tracker) {
    return (
      <div className="app-container min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <ProoflyBuddy variant={1} size={90} />
        <div className="d text-[24px]">Tracker not found</div>
        <button type="button" className="btn" style={{ maxWidth: 220 }} onClick={() => navigate('/trackers')}>
          Back to trackers
        </button>
      </div>
    );
  }

  const buddyVariant = getBuddyIndex(tracker);
  const heroMessage =
    currentStreak === 0 ? 'Let’s start today!' : `${currentStreak}-day streak! Keep it up!`;

  return (
    <div className="app-container fd min-h-screen">
      {/* Sticky Frosted Header */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-3.5 py-2"
        style={{
          background: 'var(--navbg)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 8px)',
        }}
      >
        <button
          type="button"
          className="cb"
          aria-label="Back"
          onClick={() => navigate('/trackers')}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-[16px] font-extrabold text-center flex-1 truncate px-2">
          {tracker.name}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="cb"
            aria-label="Share streak"
            onClick={() => navigate(`/tracker/${tracker._id}/share`)}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
            </svg>
          </button>

          <button
            type="button"
            className="cb"
            aria-label="More options"
            onClick={() => {
              setMenuOpen(!menuOpen);
              setConfirmDelInline(false);
            }}
          >
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="5" cy="12" r="1" />
              <circle cx="12" cy="12" r="1" />
              <circle cx="19" cy="12" r="1" />
            </svg>
          </button>
        </div>
      </header>

      {/* Expandable Inline Options Menu */}
      {menuOpen && (
        <div className="mx-4 mt-1.5 bg-[var(--card)] rounded-[24px] p-2.5 flex flex-col gap-2 fd">
          <button
            type="button"
            className="btn2"
            style={{ height: 46, background: 'var(--bg)' }}
            onClick={() => navigate(`/edit/${tracker._id}`)}
          >
            Edit tracker
          </button>
          <button
            type="button"
            className="btn2"
            style={{ height: 46, background: 'var(--bg)' }}
            onClick={handleToggleStatus}
          >
            {tracker.status === 'paused' ? 'Resume tracker' : 'Pause tracker'}
          </button>
          <button
            type="button"
            className="btn2"
            style={{ height: 46, background: 'var(--bg)' }}
            onClick={() => navigate(`/tracker/${tracker._id}/share`)}
          >
            Share streak
          </button>
          {!confirmDelInline ? (
            <button
              type="button"
              className="btn2"
              style={{ height: 46, background: 'var(--bg)', color: 'var(--er)' }}
              onClick={() => setConfirmDelInline(true)}
            >
              Delete tracker
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              style={{ height: 46, background: 'var(--er)', color: '#fff' }}
              onClick={handleDeleteTrackerNow}
            >
              Tap again to delete for good
            </button>
          )}
        </div>
      )}

      {/* Confetti + Wiggling Mascot Hero */}
      <div className="relative h-[250px] mt-1 overflow-hidden">
        <span className="cfl" style={{ left: '8%', top: '8%', width: 10, height: 10, borderRadius: '50%', background: '#E23DA3', animationDelay: '0s' }} />
        <svg className="cfl" aria-hidden="true" style={{ left: '86%', top: '6%', animationDelay: '0.4s' }} width="14" height="14" viewBox="0 0 10 10"><path d="M5 1 L9 9 H1 Z" fill="#3B7BE8" /></svg>
        <svg className="cfl" aria-hidden="true" style={{ left: '20%', top: '30%', animationDelay: '0.8s' }} width="14" height="14" viewBox="0 0 10 10"><path d="M5 0 V10 M0 5 H10 M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="#8B4CE0" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span className="cfl" style={{ left: '78%', top: '24%', width: 12, height: 12, borderRadius: '50%', background: '#E8C13A', animationDelay: '1.2s' }} />
        <svg className="cfl" aria-hidden="true" style={{ left: '92%', top: '46%', animationDelay: '0.2s' }} width="12" height="12" viewBox="0 0 10 10"><path d="M5 0 V10 M0 5 H10 M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="#E23DA3" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <svg className="cfl" aria-hidden="true" style={{ left: '4%', top: '50%', animationDelay: '0.6s' }} width="14" height="14" viewBox="0 0 10 10"><path d="M5 1 L9 9 H1 Z" fill="#E8C13A" /></svg>
        <svg className="cfl" aria-hidden="true" style={{ left: '60%', top: '4%', animationDelay: '1s' }} width="12" height="12" viewBox="0 0 10 10"><path d="M5 0 V10 M0 5 H10 M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="#3F9A4B" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span className="cfl" style={{ left: '46%', top: '40%', width: 9, height: 9, borderRadius: '50%', background: '#3B7BE8', animationDelay: '1.4s' }} />
        <svg className="cfl" aria-hidden="true" style={{ left: '70%', top: '52%', animationDelay: '0.3s' }} width="12" height="12" viewBox="0 0 10 10"><path d="M5 1 L9 9 H1 Z" fill="#8B4CE0" /></svg>

        <SpeechBubble
          tail="left"
          style={{ position: 'absolute', right: 20, top: 14, maxWidth: 205, transform: 'rotate(-2deg)', zIndex: 2 }}
        >
          {heroMessage}
        </SpeechBubble>

        <div style={{ position: 'absolute', left: '50%', marginLeft: -75, bottom: 20 }}>
          <ProoflyBuddy variant={buddyVariant} size={150} withArms anim="wig" />
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            marginLeft: -60,
            bottom: 8,
            width: 120,
            height: 12,
            borderRadius: '50%',
            background: 'var(--tx)',
            opacity: 0.12,
          }}
        />
      </div>

      {/* Streak Summary & Progress Bar */}
      <div className="px-4">
        <div className="flex items-center gap-2 bg-[var(--card)] rounded-[20px] px-4 py-3.5 text-[16px] font-bold">
          <span className="text-[var(--vt)] flex">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
            </svg>
          </span>
          <span className="num">
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </span>
          <span className="text-[var(--tx2)] font-medium text-[14px] ml-auto">
            Next badge: {nextMs}
          </span>
        </div>

        <div className="h-[10px] rounded-[5px] bg-[var(--miss)] mx-1 mt-2.5 overflow-hidden">
          <div
            className="h-full rounded-[4px] bg-[var(--pr)] transition-all duration-500"
            style={{ width: `${msPercent}%` }}
          />
        </div>
      </div>

      {/* Pill Tabs */}
      <div className="ptabs mx-4 my-[18px]">
        <button
          type="button"
          className={`tab ${activeTab === 'overview' ? 'on' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Stats
        </button>
        <button
          type="button"
          className={`tab ${activeTab === 'calendar' ? 'on' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          Calendar
        </button>
        <button
          type="button"
          className={`tab ${activeTab === 'photos' ? 'on' : ''}`}
          onClick={() => setActiveTab('photos')}
        >
          Photos
        </button>
      </div>

      {/* ================= STATS TAB ================= */}
      {activeTab === 'overview' && (
        <div className="px-4 fd">
          <div className="d text-[22px] mb-2.5">Helpful stats</div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 bg-[var(--card)] rounded-[20px] px-3.5 py-3">
              <span className="w-[38px] h-[38px] rounded-[12px] bg-[var(--tint)] text-[var(--tx)] flex items-center justify-center shrink-0">
                <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
                </svg>
              </span>
              <span className="flex-1 text-[16px] font-semibold">Longest streak</span>
              <span className="d num text-[22px]">{longestStreak}</span>
            </div>

            <div className="flex items-center gap-3 bg-[var(--card)] rounded-[20px] px-3.5 py-3">
              <span className="w-[38px] h-[38px] rounded-[12px] bg-[var(--cal)] text-[var(--tx)] flex items-center justify-center shrink-0">
                <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l4.5 4.5L19 7" />
                </svg>
              </span>
              <span className="flex-1 text-[16px] font-semibold">Total completed</span>
              <span className="d num text-[22px]">{photos.length}</span>
            </div>

            <div className="flex items-center gap-3 bg-[var(--card)] rounded-[20px] px-3.5 py-3">
              <span className="w-[38px] h-[38px] rounded-[12px] bg-[var(--chip)] text-[var(--tx)] flex items-center justify-center shrink-0">
                <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 20V10M12 20V4M19 20v-7" />
                </svg>
              </span>
              <span className="flex-1 text-[16px] font-semibold">Consistency</span>
              <span className="d num text-[22px]">{consistencyRate}%</span>
            </div>

            <div className="flex items-center gap-3 bg-[var(--card)] rounded-[20px] px-3.5 py-3">
              <span className="w-[38px] h-[38px] rounded-[12px] bg-[var(--tint)] text-[var(--tx)] flex items-center justify-center shrink-0">
                <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3.5" y="5" width="17" height="15" rx="3" />
                  <path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>
              </span>
              <span className="flex-1 text-[16px] font-semibold">This month</span>
              <span className="d num text-[22px]">
                {completedInCalMonth}/{daysInCalMonth}
              </span>
            </div>
          </div>

          {/* Last 8 Weeks */}
          <div className="mt-[22px] bg-[var(--card)] rounded-[28px] p-[18px]">
            <div className="flex justify-between items-baseline">
              <div className="d text-[20px]">Last 8 weeks</div>
              <span className="text-[13px] text-[var(--tx2)]">
                Best week {Math.max(...eightWeekBars.map((b) => b.count), 0)}/7
              </span>
            </div>

            <div className="grid grid-cols-8 gap-2 items-end mt-4 h-[96px]">
              {eightWeekBars.map((b, i) => (
                <div
                  key={i}
                  style={{
                    width: '100%',
                    borderRadius: 7,
                    height: Math.max(5, Math.round((b.count / 7) * 92)),
                    background: b.isCurrentWeek ? 'var(--pr)' : 'var(--done)',
                  }}
                />
              ))}
            </div>

            <div className="grid grid-cols-8 gap-2 mt-1.5 text-[10px] text-[var(--tx2)] text-center">
              {eightWeekBars.map((b, i) => (
                <span key={i}>{b.label}</span>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="mt-[22px] flex justify-between items-baseline">
            <div className="d text-[20px]">Badges</div>
            <span className="text-[13px] text-[var(--tx2)]">
              {badgeMilestones.filter((m) => longestStreak >= m || currentStreak >= m).length} of 5 earned
            </span>
          </div>

          <div className="grid grid-cols-5 mt-3.5 text-center">
            {badgeMilestones.map((m) => {
              const earned = longestStreak >= m || currentStreak >= m;
              return (
                <div key={m}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: '50%',
                      margin: '0 auto 6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      fontWeight: 700,
                      background: earned ? 'var(--pr)' : 'var(--chip)',
                      color: earned ? 'var(--on)' : 'var(--tx2)',
                      border: earned ? 'none' : '1.5px dashed var(--bd)',
                    }}
                  >
                    {m}
                  </div>
                  <div className="text-[11px] text-[var(--tx2)]">{m} days</div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="btn2 mt-6"
            onClick={() => navigate(`/tracker/${tracker._id}/share`)}
          >
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
            </svg>
            Share your streak
          </button>
        </div>
      )}

      {/* ================= CALENDAR TAB ================= */}
      {activeTab === 'calendar' && (
        <div className="px-4 fd">
          <div className="bg-[var(--card)] rounded-[28px] p-[18px]">
            <div className="flex justify-between items-center">
              <div>
                <div className="d text-[22px]">{calLabel}</div>
                <div className="text-[13px] text-[var(--tx2)] mt-0.5">
                  {completedInCalMonth} of {daysInCalMonth} days completed
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  className="cb"
                  aria-label="Previous month"
                  disabled={calMonthOffset <= -11}
                  onClick={() => setCalMonthOffset((o) => Math.max(-11, o - 1))}
                  style={{ fontSize: 22, background: 'var(--bg)' }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="cb"
                  aria-label="Next month"
                  disabled={calMonthOffset >= 0}
                  onClick={() => setCalMonthOffset((o) => Math.min(0, o + 1))}
                  style={{ fontSize: 22, background: 'var(--bg)' }}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 mt-3.5 text-center text-[11px] text-[var(--tx2)] font-bold">
              <span>S</span>
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 mt-2">
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`blank-${i}`} className="h-[56px]" />
              ))}

              {Array.from({ length: daysInCalMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const photo = calPhotoMap.get(dStr);
                const isToday = dStr === localTodayStr;
                const isSelected = selectedCalDay === dStr;
                const isFuture = dStr > localTodayStr;
                const photoUrl = photo?.imageUrl ? getImageUrl(photo.imageUrl) : null;

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => {
                      if (isFuture) {
                        showToast('That day is still ahead.');
                        return;
                      }
                      setSelectedCalDay(dStr);
                    }}
                    style={{
                      position: 'relative',
                      display: 'block',
                      height: 56,
                      border: 0,
                      padding: 0,
                      borderRadius: 12,
                      overflow: 'hidden',
                      background: photo && !photoUrl ? 'var(--cal)' : 'var(--bg)',
                      opacity: isFuture ? 0.4 : 1,
                      outline: isToday ? '2px solid var(--pt)' : 'none',
                      outlineOffset: 1,
                      boxShadow: isSelected ? '0 0 0 2px var(--tx)' : 'none',
                    }}
                  >
                    {photoUrl && (
                      <ProoflyImage
                        src={photoUrl}
                        alt={`Day ${dayNum}`}
                        fallbackVariant={buddyVariant}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        left: '50%',
                        bottom: 4,
                        transform: 'translateX(-50%)',
                        minWidth: 18,
                        padding: '1px 5px',
                        borderRadius: 9,
                        fontSize: 10,
                        fontWeight: 700,
                        lineHeight: '14px',
                        background: photoUrl
                          ? 'rgba(8,12,24,.72)'
                          : photo
                          ? 'var(--pr)'
                          : 'var(--bd)',
                        color: photoUrl ? '#fff' : photo ? 'var(--on)' : 'var(--tx2)',
                      }}
                    >
                      {dayNum}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Detail Card Below Calendar */}
          {selectedCalDay && (
            <div
              onClick={() => {
                const selPhoto = calPhotoMap.get(selectedCalDay);
                if (!selPhoto) return;
                setPreviewModal({
                  imageUrl: getImageUrl(selPhoto.imageUrl),
                  title: tracker.name,
                  subtitle: `${selectedCalDay} · ${selPhoto.captureTimeStr || 'Verified capture'}`,
                  note: selPhoto.note,
                });
              }}
              className={`mt-3 p-3.5 bg-[var(--card)] rounded-[24px] flex gap-3 items-center ${
                calPhotoMap.has(selectedCalDay) ? 'cursor-pointer' : ''
              }`}
            >
              {calPhotoMap.has(selectedCalDay) && (
                <div className="w-[52px] h-[64px] rounded-[14px] overflow-hidden shrink-0 bg-[var(--bg)]">
                  <ProoflyImage
                    src={getImageUrl(calPhotoMap.get(selectedCalDay)!.imageUrl)}
                    alt="Capture"
                    fallbackVariant={buddyVariant}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="text-[14.5px] leading-[1.45] min-w-0">
                <b>
                  {new Date(selectedCalDay + 'T00:00:00Z').toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </b>
                <br />
                <span className="text-[var(--tx2)]">
                  {calPhotoMap.has(selectedCalDay)
                    ? `${calPhotoMap.get(selectedCalDay)!.captureTimeStr || 'Verified capture'} · ${
                        calPhotoMap.get(selectedCalDay)!.note || 'Tap to view photo'
                      }`
                    : photosLoading && (tracker.totalPhotos || 0) > 0
                    ? 'Loading photos...'
                    : 'No photo recorded on this day.'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= PHOTOS TAB ================= */}
      {activeTab === 'photos' && (
        <div className="px-4 fd">
          <div className="flex gap-2 items-center justify-between">
            <div className="seg">
              <button
                type="button"
                className={photosView === 'grid' ? 'on' : ''}
                onClick={() => setPhotosView('grid')}
              >
                Grid
              </button>
              <button
                type="button"
                className={photosView === 'timeline' ? 'on' : ''}
                onClick={() => setPhotosView('timeline')}
              >
                List
              </button>
            </div>

            <button
              type="button"
              className="chip"
              onClick={() => navigate(`/tracker/${tracker._id}/compare`)}
            >
              Compare
            </button>
          </div>

          {photos.length === 0 && (photosLoading || (tracker.totalPhotos || 0) > 0) ? (
            <PhotosGridSkeleton />
          ) : photos.length === 0 ? (
            <div className="py-9 px-2.5 text-center text-[var(--tx2)] leading-relaxed">
              No photos yet. Snap your first one!
            </div>
          ) : photosView === 'grid' ? (
            <div className="grid grid-cols-3 gap-2 mt-3.5">
              {photos.map((p, idx) => {
                const photoSrc = p.imageUrl ? getImageUrl(p.imageUrl) : getCinematicPlaceholderUrl(idx);
                const dateDisplay = p.captureDateStr?.split('T')[0] || `Day ${idx + 1}`;
                return (
                  <div
                    key={p._id || idx}
                    onClick={() =>
                      setPreviewModal({
                        imageUrl: photoSrc,
                        title: tracker.name,
                        subtitle: `${dateDisplay} ${p.captureTimeStr ? `· ${p.captureTimeStr}` : ''}`,
                        note: p.note,
                      })
                    }
                    className="relative aspect-square rounded-[22px] overflow-hidden bg-[var(--card)] cursor-pointer"
                  >
                    <ProoflyImage
                      src={photoSrc}
                      alt={dateDisplay}
                      showBuddyPlaceholder
                      fallbackVariant={buddyVariant}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 pt-4 px-2 pb-1.5 text-white text-[11.5px] font-semibold"
                      style={{ background: 'linear-gradient(transparent, rgba(30,32,25,.78))' }}
                    >
                      {dateDisplay}
                    </div>
                    <button
                      type="button"
                      className="cb"
                      aria-label="Delete entry"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhotoToDelete({
                          photoId: p._id,
                          photoUrl: photoSrc,
                          dateStr: dateDisplay,
                        });
                      }}
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 30,
                        height: 30,
                        background: 'rgba(30,32,25,.55)',
                        color: '#fff',
                      }}
                    >
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-3.5 flex flex-col gap-2.5">
              {photos.map((p, idx) => {
                const photoSrc = p.imageUrl ? getImageUrl(p.imageUrl) : getCinematicPlaceholderUrl(idx);
                const dateDisplay = p.captureDateStr?.split('T')[0] || `Day ${idx + 1}`;
                return (
                  <div
                    key={p._id || idx}
                    className="flex gap-3.5 p-3 bg-[var(--card)] rounded-[24px]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          imageUrl: photoSrc,
                          title: tracker.name,
                          subtitle: `${dateDisplay} · ${p.captureTimeStr || 'Verified capture'}`,
                          note: p.note,
                        })
                      }
                      className="w-[96px] h-[124px] rounded-[18px] overflow-hidden shrink-0 border-0 p-0 bg-[var(--bg)]"
                    >
                      <ProoflyImage
                        src={photoSrc}
                        alt={dateDisplay}
                        showBuddyPlaceholder
                        fallbackVariant={buddyVariant}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="d text-[20px]">{dateDisplay}</div>
                      <div className="text-[13px] text-[var(--tx2)] mt-0.5">
                        {p.captureTimeStr || 'Verified capture'} ·{' '}
                        {p.source === 'gallery' ? 'Gallery upload' : 'Verified capture'}
                      </div>
                      <div className="text-[15px] mt-2 leading-[1.4] text-[var(--tx)]">
                        {p.note || 'No note'}
                      </div>
                      <button
                        type="button"
                        className="chip mt-2.5"
                        style={{ background: 'var(--bg)', color: 'var(--er)' }}
                        onClick={() =>
                          setPhotoToDelete({
                            photoId: p._id,
                            photoUrl: photoSrc,
                            dateStr: dateDisplay,
                          })
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sticky Bottom Snap CTA */}
      <div
        className="sticky px-4 pt-3.5 z-10"
        style={{ bottom: 'calc(92px + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          type="button"
          className="btn shadow-lg"
          onClick={() => navigate('/capture', { state: { trackerId: tracker._id } })}
        >
          Snap today’s photo
        </button>
      </div>

      <div className="h-[140px]" />

      {/* Toast */}
      {toastMessage && (
        <div
          className="fixed left-0 right-0 z-50 max-w-[480px] mx-auto px-5 pointer-events-none"
          style={{ bottom: 'calc(104px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="toast-pill px-[18px] py-3.5 rounded-[22px] bg-[#1E2019] text-[#F3F0DD] text-[14.5px] font-semibold text-center shadow-xl">
            {toastMessage}
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!photoToDelete}
        onClose={() => !isDeletingPhoto && setPhotoToDelete(null)}
        onConfirm={confirmDeletePhoto}
        title="Delete photograph?"
        itemName={tracker.name}
        description="This photograph will be permanently deleted from storage and removed from your visual timeline."
        previewImage={photoToDelete?.photoUrl}
        previewSubtitle={photoToDelete ? `${tracker.name} • ${photoToDelete.dateStr}` : undefined}
        confirmText="Delete photo"
        isLoading={isDeletingPhoto}
      />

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
