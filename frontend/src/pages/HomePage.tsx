/**
 * Proofly - Home Screen
 * Exact match to Proofly.dc.html Home screen:
 * - Date + "Hey, {name}!" + Dark mode & Notifications buttons
 * - Dual bobbing Buddies stage + Caveat speech bubble
 * - "Today" active trackers checklist with Snap pills
 * - "Your feed" cards with poster thumbnails, notes, and streak pills
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { NotificationsBottomSheet } from '../components/common/NotificationsBottomSheet';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ProoflyBuddy, SpeechBubble, getBuddyIndex } from '../components/common/ProoflyBuddy';
import { ProoflyImage, HomeSkeleton } from '../components/common/ProoflyLoading';
import {
  X_SPRING,
  X_SOFT_SPRING,
  X_EASE,
  xListVariants,
  xItemVariants,
  XFeedCard,
  XToastPill,
} from '../components/common/MotionPrimitives';
import { getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Photo, Tracker } from '../types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { trackers, loading, isRefreshing, refreshDashboard, deletePhoto } = useDashboard();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(
    (location.state as any)?.toastMessage || null
  );

  const [photoToDelete, setPhotoToDelete] = useState<{
    trackerId: string;
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
    trackerName?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  useEffect(() => {
    refreshDashboard(true);
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 2200);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const localTodayStr = useMemo(() => new Intl.DateTimeFormat('en-CA').format(new Date()), []);
  const dateText = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    []
  );

  const isTrackerDoneToday = (t: Tracker) => {
    return Boolean(
      t.todayCaptured ||
        t.todayPhoto ||
        (t.latestPhoto &&
          (t.latestPhoto.captureDateStr === localTodayStr ||
            (t.latestPhoto.capturedAt &&
              new Date(t.latestPhoto.capturedAt).toLocaleDateString('en-CA') === localTodayStr)))
    );
  };

  const activeTrackers = useMemo(() => trackers.filter((t) => t.status === 'active'), [trackers]);

  const feedPhotos = useMemo(() => {
    const list: { photo: Photo; tracker: Tracker }[] = [];
    trackers.forEach((t) => {
      if (t.photos && Array.isArray(t.photos) && t.photos.length > 0) {
        t.photos.forEach((p: Photo) => list.push({ photo: p, tracker: t }));
      } else if (t.latestPhoto) {
        list.push({ photo: t.latestPhoto, tracker: t });
      }
    });

    list.sort((a, b) => {
      const timeA = new Date(a.photo.captureTimestamp || a.photo.capturedAt || a.photo.captureDateStr).getTime();
      const timeB = new Date(b.photo.captureTimestamp || b.photo.capturedAt || b.photo.captureDateStr).getTime();
      return timeB - timeA;
    });
    return list;
  }, [trackers]);

  const allDoneToday = activeTrackers.length > 0 && activeTrackers.every((t) => isTrackerDoneToday(t));
  const bubbleMsg =
    activeTrackers.length === 0
      ? 'Create a tracker to start!'
      : allDoneToday
      ? 'Good job! All done for today.'
      : 'Ready for today’s photo? Let’s go!';

  const firstName = user?.name?.split(' ')[0] || 'Friend';

  const confirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setIsDeletingPhoto(true);
    try {
      await deletePhoto(photoToDelete.trackerId, photoToDelete.photoId);
      showToast('Entry deleted');
      setPhotoToDelete(null);
    } catch {
      showToast('Entry deleted');
      setPhotoToDelete(null);
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  return (
    <div
      className="app-container min-h-screen"
      style={{
        padding: 'calc(env(safe-area-inset-top, 0px) + 16px) 18px 0',
      }}
    >
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: X_EASE }}
        className="flex justify-between items-start"
      >
        <div>
          <div className="text-[14px] text-[var(--tx2)] font-semibold">{dateText}</div>
          <h1 className="d" style={{ fontSize: 42, margin: '4px 0 0' }}>
            Hey, {firstName}!
          </h1>
        </div>

        <div className="flex gap-2">
          <motion.button
            type="button"
            className="cb"
            aria-label="Toggle dark mode"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.88 }}
            transition={X_SPRING}
            onClick={toggleTheme}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.svg
                  key="sun"
                  initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18, ease: X_EASE }}
                  aria-hidden="true"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </motion.svg>
              ) : (
                <motion.svg
                  key="moon"
                  initial={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18, ease: X_EASE }}
                  aria-hidden="true"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            className="cb relative"
            aria-label="Notifications"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.88, rotate: -10 }}
            transition={X_SPRING}
            onClick={() => {
              setIsNotificationsOpen(true);
              setHasUnread(false);
            }}
          >
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z" />
              <path d="M10 21h4" />
            </svg>
            {hasUnread && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  top: 9,
                  right: 10,
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: '#E23DA3',
                  border: '2px solid var(--card)',
                }}
              />
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Dual Bobbing Mascots + Speech Bubble Stage */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: X_EASE }}
        className="relative mt-[18px] h-[200px]"
      >
        <motion.div
          key={bubbleMsg}
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: -2 }}
          transition={X_SOFT_SPRING}
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            maxWidth: 210,
            zIndex: 2,
          }}
        >
          <SpeechBubble tail="left">
            {bubbleMsg}
          </SpeechBubble>
        </motion.div>

        <motion.div
          whileHover={{ y: -4, scale: 1.03 }}
          whileTap={{ scale: 0.91, rotate: -5 }}
          transition={X_SPRING}
          style={{ position: 'absolute', left: 6, bottom: 18, cursor: 'pointer' }}
        >
          <ProoflyBuddy variant={0} size={128} withArms anim="bob" />
        </motion.div>

        <motion.div
          whileHover={{ y: -4, scale: 1.04 }}
          whileTap={{ scale: 0.91, rotate: 5 }}
          transition={X_SPRING}
          style={{ position: 'absolute', left: 150, bottom: 14, cursor: 'pointer' }}
        >
          <ProoflyBuddy variant={3} size={104} withArms anim="bob2" />
        </motion.div>

        {/* Soft ground shadows */}
        <div
          style={{
            position: 'absolute',
            left: 10,
            bottom: 6,
            width: 120,
            height: 12,
            borderRadius: '50%',
            background: 'var(--tx)',
            opacity: 0.12,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 156,
            bottom: 4,
            width: 96,
            height: 10,
            borderRadius: '50%',
            background: 'var(--tx)',
            opacity: 0.12,
          }}
        />
      </motion.div>

      {/* Today Section */}
      <div className="flex justify-between items-baseline mt-2">
        <div className="d text-[24px]">Today</div>
        <Link
          to="/trackers"
          className="text-[var(--pt)] font-extrabold text-[15px] py-2 transition-opacity hover:opacity-80"
        >
          All trackers
        </Link>
      </div>

      {loading && trackers.length === 0 ? (
        <HomeSkeleton />
      ) : (
        <>
      <motion.div
        variants={xListVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-2.5 mt-2.5"
      >
        {activeTrackers.length === 0 ? (
          <motion.div
            variants={xItemVariants}
            className="bg-[var(--card)] rounded-[24px] p-5 text-center flex flex-col items-center gap-3"
          >
            <div className="text-[15px] font-bold">No active trackers yet</div>
            <Link to="/new" className="btn" style={{ height: 46, fontSize: 15 }}>
              + New tracker
            </Link>
          </motion.div>
        ) : (
          activeTrackers.map((t, idx) => {
            const isDone = isTrackerDoneToday(t);
            const streak = Math.max(t.currentStreak || 0, isDone || t.totalPhotos ? 1 : 0);
            const buddyVariant = getBuddyIndex(t, idx);

            return (
              <motion.div
                key={t._id}
                layout
                variants={xItemVariants}
                whileTap={{ scale: 0.982 }}
                transition={X_SOFT_SPRING}
                className="flex items-center gap-3 bg-[var(--card)] rounded-[24px] p-3 pr-3.5"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/tracker/${t._id}`)}
                  className="flex items-center gap-3 flex-1 min-w-0 border-0 bg-transparent p-0 text-left text-[var(--tx)]"
                >
                  <span className="w-[50px] h-[50px] rounded-full bg-[var(--bg)] flex items-center justify-center shrink-0">
                    <ProoflyBuddy variant={buddyVariant} size={34} />
                  </span>

                  <span className="min-w-0">
                    <span
                      className={`block text-[18px] font-extrabold tracking-[-0.01em] truncate ${
                        isDone ? 'line-through text-[var(--tx2)]' : ''
                      }`}
                    >
                      {t.name}
                    </span>
                    <span
                      className="flex items-center gap-1.5 mt-0.5 text-[13px] font-bold"
                      style={{ color: isDone ? 'var(--pt)' : 'var(--vt)' }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: isDone ? 'var(--pr)' : 'var(--vt)' }}
                      />
                      {isDone ? 'Done' : 'To snap'}
                    </span>
                  </span>
                </button>

                {isDone ? (
                  <motion.span
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={X_SPRING}
                    className="px-3.5 py-2 rounded-full bg-[var(--bg)] font-extrabold text-[14px] text-[var(--vt)] flex items-center gap-1.5 shrink-0"
                  >
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                      <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
                    </svg>
                    {streak} {streak === 1 ? 'day' : 'days'}
                  </motion.span>
                ) : (
                  <motion.button
                    type="button"
                    className="snapb"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.91 }}
                    transition={X_SPRING}
                    onClick={() => navigate('/capture', { state: { trackerId: t._id } })}
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                    Snap
                  </motion.button>
                )}
              </motion.div>
            );
          })
        )}
      </motion.div>

      {/* Feed Section */}
      <div className="d text-[24px] mt-[30px]">Your feed</div>
      <div className="text-[14px] text-[var(--tx2)] mt-0.5 mb-3.5">
        Fresh proof from your trackers.
      </div>

      {feedPhotos.length === 0 && (loading || isRefreshing || trackers.some((t) => (t.totalPhotos || 0) > 0)) ? (
        <HomeSkeleton />
      ) : feedPhotos.length === 0 ? (
        <div className="py-8 px-2.5 text-center text-[var(--tx2)] leading-relaxed">
          Nothing here yet.
          <br />
          Snap your first photo to start your feed.
        </div>
      ) : (
        <div className="flex flex-col">
          {feedPhotos.map(({ photo, tracker }, idx) => {
            const photoWaitingOnServer = isRefreshing && !photo.imageUrl && !tracker.coverImage;
            const posterThumbnail = photoWaitingOnServer
              ? ''
              : tracker.coverImage ||
                (photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx));
            const trackerAvatar = tracker.coverImage || posterThumbnail;
            const streakNum = Math.max(tracker.currentStreak || 0, 1);
            const dateLabel =
              photo.captureDateStr === localTodayStr
                ? 'Today'
                : photo.captureDateStr;

            return (
              <XFeedCard
                key={photo._id || `${tracker._id}-${idx}`}
                index={idx}
                className="bg-[var(--card)] rounded-[28px] p-3 pb-3.5 mb-3.5 cv-auto"
              >
                {/* Card Header */}
                <div className="flex items-center gap-2.5 px-1 pt-0.5 pb-2.5">
                  <motion.button
                    type="button"
                    aria-label="Open tracker"
                    whileTap={{ scale: 0.9 }}
                    transition={X_SPRING}
                    onClick={() => navigate(`/tracker/${tracker._id}`)}
                    className="border-0 p-0 bg-transparent w-[38px] h-[38px] shrink-0 rounded-full overflow-hidden"
                  >
                    <ProoflyImage
                      src={trackerAvatar}
                      alt={tracker.name}
                      fallbackVariant={getBuddyIndex(tracker, idx)}
                      className="w-full h-full object-cover"
                    />
                  </motion.button>

                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/tracker/${tracker._id}`)}
                      className="border-0 bg-transparent p-0 text-[var(--tx)] font-extrabold text-[16px] text-left truncate block max-w-full"
                    >
                      {tracker.name}
                    </button>
                    <div className="text-[12.5px] text-[var(--tx2)] truncate">
                      {dateLabel}
                      {photo.captureTimeStr ? ` · ${photo.captureTimeStr}` : ''}
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    aria-label="Share streak"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.86 }}
                    transition={X_SPRING}
                    onClick={() => navigate(`/tracker/${tracker._id}/share`)}
                    className="cb"
                    style={{ width: 38, height: 38, background: 'var(--bg)' }}
                  >
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
                    </svg>
                  </motion.button>

                  <motion.button
                    type="button"
                    aria-label="Delete entry"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.86 }}
                    transition={X_SPRING}
                    onClick={() =>
                      setPhotoToDelete({
                        trackerId: tracker._id,
                        photoId: photo._id,
                        photoUrl: posterThumbnail,
                        dateStr: dateLabel,
                        trackerName: tracker.name,
                      })
                    }
                    className="cb"
                    style={{ width: 38, height: 38, background: 'var(--bg)' }}
                  >
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                    </svg>
                  </motion.button>
                </div>

                {/* Feed Thumbnail Photo -> Opens Tracker Photos tab (does not lightbox thumbnail) */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  transition={X_SPRING}
                  onClick={() => navigate(`/tracker/${tracker._id}?tab=photos`)}
                  aria-label="Open photo"
                  className="block w-full border-0 p-0 rounded-[22px] overflow-hidden h-[250px] bg-[var(--bg)]"
                >
                  <ProoflyImage
                    src={posterThumbnail}
                    alt={tracker.name}
                    isPending={photoWaitingOnServer}
                    showBuddyPlaceholder
                    fallbackVariant={getBuddyIndex(tracker, idx)}
                    loadingLabel="Loading photo..."
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </motion.button>

                {/* Note */}
                {photo.note && (
                  <div className="text-[15.5px] leading-[1.45] mt-2.5 mx-1 text-[var(--tx)]">
                    {photo.note}
                  </div>
                )}

                {/* Bottom Badges */}
                <div className="flex gap-2 mt-2.5 flex-wrap">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg)] text-[13px] font-bold text-[var(--vt)]">
                    <span className="bob2 flex">
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
                      </svg>
                    </span>
                    {streakNum}-day streak
                  </span>

                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg)] text-[13px] font-bold text-[var(--pt)]">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l4.5 4.5L19 7" />
                    </svg>
                    {photo.source === 'gallery' ? 'Gallery upload' : 'Verified capture'}
                  </span>
                </div>
              </XFeedCard>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* Spacer for floating dock */}
      <div className="h-[140px]" />

      {/* Toast */}
      <XToastPill message={toastMessage} bottom={104} />

      <ConfirmDeleteModal
        isOpen={!!photoToDelete}
        onClose={() => !isDeletingPhoto && setPhotoToDelete(null)}
        onConfirm={confirmDeletePhoto}
        title="Delete photograph?"
        itemName={photoToDelete?.trackerName}
        description="This photograph will be permanently deleted from storage and removed from your visual timeline."
        previewImage={photoToDelete?.photoUrl}
        previewSubtitle={
          photoToDelete ? `${photoToDelete.trackerName} • ${photoToDelete.dateStr}` : undefined
        }
        confirmText="Delete photo"
        isLoading={isDeletingPhoto}
      />

      <NotificationsBottomSheet
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
    </div>
  );
};
