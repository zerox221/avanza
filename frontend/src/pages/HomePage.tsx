import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { getImageUrl } from '../services/api';
import { AvanzaBrand } from '../components/common/AvanzaBrand';
import { IllustratedPlaceholder } from '../components/common/IllustratedPlaceholder';
import { NotificationSheet } from '../components/layout/NotificationSheet';
import { DashboardSkeleton } from '../components/common/AvanzaLoadingScreen';
import { getPlanetAvatarUrl } from '../utils/avatar';
import {
  Sun,
  Moon,
  Bell,
  Plus,
  ArrowRight,
  Camera,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { dashboard, trackers, loading, refreshDashboard } = useDashboard();
  const navigate = useNavigate();
  const location = useLocation();

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(
    (location.state as any)?.toastMessage || null
  );

  useEffect(() => {
    // Silent background sync when visiting home
    refreshDashboard(true);

    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [refreshDashboard, toastMessage]);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const activeTrackers = trackers.filter((t) => t.status === 'active');
  const localTodayStr = new Intl.DateTimeFormat('en-CA').format(new Date());

  const isTrackerDoneToday = (t: any) => {
    return Boolean(
      t.todayCaptured ||
      t.todayPhoto ||
      (t.latestPhoto && (t.latestPhoto.captureDateStr === localTodayStr || (t.latestPhoto.capturedAt && new Date(t.latestPhoto.capturedAt).toLocaleDateString('en-CA') === localTodayStr)))
    );
  };

  const allDoneToday = activeTrackers.length > 0 && activeTrackers.every((t) => isTrackerDoneToday(t));

  const bestStreak =
    dashboard?.streaks?.longestStreak ||
    dashboard?.streaks?.currentStreak ||
    (trackers.length > 0
      ? Math.max(
          ...trackers.map((t) =>
            Math.max(t.currentStreak || 0, (t.totalPhotos && t.totalPhotos > 0) || t.todayCaptured ? 1 : 0)
          ),
          0
        )
      : (dashboard?.counts?.totalPhotos ?? 0) > 0 ? 1 : 0);
  const totalPhotos = dashboard?.counts?.totalPhotos ?? 0;
  const activeCount = activeTrackers.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="app-container flex flex-col pb-[110px] min-h-screen"
    >
      {/* Top Bar */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md">
        <AvanzaBrand size="md" showSymbol={true} />

        <div className="flex items-center gap-2">
          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors"
          >
            {theme === 'dark' ? <Sun size={19} className="text-[#C6F04A]" /> : <Moon size={19} className="text-[#2547E8]" />}
          </button>

          {/* Notification Bell */}
          <button
            onClick={() => setIsNotificationOpen(true)}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors relative"
          >
            <Bell size={19} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#C6F04A] ring-2 ring-[var(--bg)]"></span>
          </button>

          {/* Profile Avatar */}
          <Link
            to="/profile"
            aria-label="My Profile"
            className="w-10 h-10 rounded-full border border-[var(--bd)] overflow-hidden bg-[#16181D] flex items-center justify-center hover:scale-105 transition-transform shadow-sm"
          >
            <img
              src={user?.avatar || getPlanetAvatarUrl(user?.name)}
              alt={user?.name || 'Profile'}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      {loading && !dashboard && trackers.length === 0 ? (
        <DashboardSkeleton />
      ) : (
      <main className="px-5 flex flex-col gap-8 pt-2">
        {/* Greeting & Headline */}
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-[var(--tx2)]">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Friend'}
          </span>
          <h1 className="font-sora font-bold text-[32px] leading-[1.1] text-[var(--tx)] tracking-[-0.03em] max-w-[340px]">
            Your progress,
            <br />
            beautifully
            <br />
            documented.
          </h1>
        </div>

        {/* Bento Stats Grid */}
        <section aria-label="Key Statistics">
          <div className="grid grid-cols-2 gap-3">
            {/* Left Tile (spans 2 rows): Electric Background */}
            <div className="row-span-2 rounded-[24px] bg-[#2547E8] text-white p-5 flex flex-col justify-between shadow-lg shadow-[#2547E8]/20 min-h-[170px]">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-white/80">
                BEST STREAK
              </span>
              <div className="flex flex-col my-auto">
                <span className="font-sora font-bold text-[72px] leading-[0.95] tracking-tight">
                  {bestStreak}
                </span>
                <span className="text-xs text-white/90 font-medium mt-1">
                  days in a row
                </span>
              </div>
            </div>

            {/* Right Top Tile: Acid Lime */}
            <div className="rounded-[24px] bg-[#C6F04A] text-[#101114] p-4 flex flex-col justify-between min-h-[82px] shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#101114]/75">
                PHOTOS
              </span>
              <span className="font-sora font-bold text-[36px] leading-none tracking-tight">
                {totalPhotos}
              </span>
            </div>

            {/* Right Bottom Tile: Neutral Card */}
            <div className="rounded-[24px] bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] p-4 flex flex-col justify-between min-h-[82px] shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
                ACTIVE
              </span>
              <span className="font-sora font-bold text-[36px] leading-none tracking-tight">
                {activeCount}
              </span>
            </div>
          </div>
        </section>

        {/* Today Section */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-sora font-bold text-xl text-[var(--tx)]">Today</h2>
            <span className="text-xs font-medium text-[var(--tx2)]">
              {activeTrackers.length === 0
                ? 'Create a tracker to begin'
                : allDoneToday
                ? 'All done for today ✨'
                : 'Make today count'}
            </span>
          </div>

          {activeTrackers.length === 0 ? (
            <div className="p-6 rounded-[20px] bg-[var(--card)] border border-[var(--bd)] text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--chip)] flex items-center justify-center text-[var(--pr)]">
                <Camera size={24} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-sora font-semibold text-base text-[var(--tx)]">
                  No active trackers yet
                </span>
                <p className="text-xs text-[var(--tx2)] max-w-xs">
                  Create your personal visual progress tracker and capture your first live proof today.
                </p>
              </div>
              <Link
                to="/create"
                className="mt-1 px-5 h-11 rounded-xl bg-[var(--pr)] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[var(--pr)]/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Plus size={16} /> Create Progress Tracker
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {activeTrackers.map((tracker) => {
                const isDone = isTrackerDoneToday(tracker);
                // On Day 1, streak is at least 1 when captured today or has photos!
                const streak = Math.max(
                  tracker.currentStreak || 0,
                  isDone || (tracker.totalPhotos && tracker.totalPhotos > 0) ? 1 : 0
                );

                return (
                  <div
                    key={tracker._id}
                    className="p-3.5 rounded-[18px] bg-[var(--card)] border border-[var(--bd)] flex items-center justify-between gap-3 shadow-sm hover:border-[var(--pr)]/50 transition-colors"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-medium text-[15px] text-[var(--tx)] truncate">
                        {tracker.name}
                      </span>
                      <span className="text-xs text-[var(--tx2)] flex items-center gap-1">
                        {isDone ? (
                          <>
                            <CheckCircle2 size={13} className="text-[#C6F04A]" />
                            <span className="text-[var(--tx)] font-medium">Done today</span> • {streak}-day streak
                          </>
                        ) : (
                          <>
                            <span className="text-[var(--pr)] font-medium">Not yet</span> • {streak > 0 ? `${streak}-day streak` : 'Ready for Day 1'}
                          </>
                        )}
                      </span>
                    </div>

                    {isDone ? (
                      <Link
                        to={`/tracker/${tracker._id}`}
                        className="px-3.5 h-8 rounded-full border border-[var(--bd)] bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1 shrink-0"
                      >
                        View
                      </Link>
                    ) : (
                      <Link
                        to="/capture"
                        state={{ trackerId: tracker._id }}
                        className="px-4 h-8 rounded-full bg-[var(--pr)] text-white text-xs font-semibold flex items-center gap-1 shadow-sm shadow-[var(--pr)]/25 hover:scale-105 active:scale-95 transition-all shrink-0"
                      >
                        <Camera size={13} /> Capture
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Progress Section - Perfectly Aligned 2-Column Grid */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-sora font-bold text-xl text-[var(--tx)]">My Progress</h2>
            <Link
              to="/progress"
              className="text-xs font-semibold text-[var(--pr)] hover:underline flex items-center gap-0.5"
            >
              See all <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {trackers.map((tracker, idx) => {
              const photoUrl = tracker.latestPhoto ? getImageUrl(tracker.latestPhoto.imageUrl) : null;
              const completedCount = tracker.totalPhotos || 0;

              return (
                <Link
                  key={tracker._id}
                  to={`/tracker/${tracker._id}`}
                  className="w-full aspect-[3/4.2] rounded-[24px] relative overflow-hidden border border-[var(--bd)] shadow-md group transition-all duration-200 active:scale-95"
                >
                  {/* Photo or Landscape Placeholder */}
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={tracker.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <IllustratedPlaceholder paletteIndex={idx} className="w-full h-full object-cover" />
                  )}

                  {/* Days Completed Pill Top-Left */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-bold text-white font-mono">
                    {completedCount} {completedCount === 1 ? 'day' : 'days'}
                  </div>

                  {/* Bottom Gradient Overlay */}
                  <div className="absolute inset-x-0 bottom-0 pt-12 pb-3.5 px-3.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex flex-col justify-end text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C6F04A]">
                      {tracker.category}
                    </span>
                    <h3 className="font-sora font-bold text-[16px] leading-tight line-clamp-1 mt-0.5">
                      {tracker.name}
                    </h3>
                    <span className="text-[11px] text-white/80 font-medium mt-1">
                      {completedCount > 0
                        ? `${Math.max(1, tracker.currentStreak || 1)}-day streak`
                        : 'Daily proof'}
                    </span>
                  </div>
                </Link>
              );
            })}

            {/* Dashed "+ New" Card in the grid */}
            <Link
              to="/create"
              className="w-full aspect-[3/4.2] rounded-[24px] border-2 border-dashed border-[var(--bd)] hover:border-[var(--pr)] bg-[var(--chip)]/30 hover:bg-[var(--chip)]/60 transition-all flex flex-col items-center justify-center gap-2.5 text-[var(--tx2)] hover:text-[var(--tx)] p-4 group"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--chip)] border border-[var(--bd)] flex items-center justify-center text-[var(--tx)] group-hover:bg-[var(--pr)] group-hover:text-white transition-colors">
                <Plus size={22} />
              </div>
              <span className="font-sora font-semibold text-xs sm:text-sm text-center">New progress</span>
            </Link>
          </div>
        </section>
      </main>
      )}

      {/* Notifications Bottom Sheet */}
      <NotificationSheet isOpen={isNotificationOpen} onClose={() => setIsNotificationOpen(false)} />

      {/* Auth Toast Notification (clears after 2.2s per spec) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-[88px] left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#16181D] border border-[#2547E8]/40 text-white text-xs font-semibold shadow-2xl shadow-black/80 flex items-center gap-2 pointer-events-none"
          >
            <span className="w-2 h-2 rounded-full bg-[#C6F04A] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
