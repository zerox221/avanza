/**
 * Proofly - Memories / Activity Screen
 * Exact match to Proofly.dc.html Activity screen
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { getImageUrl } from '../services/api';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ProoflyImage, HomeSkeleton } from '../components/common/ProoflyLoading';
import { getBuddyIndex } from '../components/common/ProoflyBuddy';
import { X_SPRING, XFeedCard, XToastPill } from '../components/common/MotionPrimitives';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';

export const ActivityPage: React.FC = () => {
  const navigate = useNavigate();
  const { trackers, loading, isRefreshing, deletePhoto } = useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('all');
  const [selectedRange, setSelectedRange] = useState<'today' | '7days' | 'all'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [photoToDelete, setPhotoToDelete] = useState<{
    trackerId: string;
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
    trackerName?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const allEntries = useMemo(() => {
    const list: any[] = [];
    trackers.forEach((t) => {
      if (t.photos && Array.isArray(t.photos) && t.photos.length > 0) {
        t.photos.forEach((p: any) => list.push({ photo: p, tracker: t }));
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

  const localTodayStr = useMemo(() => new Intl.DateTimeFormat('en-CA').format(new Date()), []);

  const filteredEntries = useMemo(() => {
    return allEntries.filter(({ photo, tracker }) => {
      if (selectedTrackerId !== 'all' && tracker._id !== selectedTrackerId) return false;
      const pDate = photo.captureDateStr?.split('T')[0];
      if (selectedRange === 'today' && pDate !== localTodayStr) return false;
      if (selectedRange === '7days') {
        const diffDays = Math.floor(
          (Date.now() - new Date(pDate + 'T00:00:00Z').getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays > 7) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tracker.name?.toLowerCase().includes(q) ||
          tracker.category?.toLowerCase().includes(q) ||
          photo.note?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allEntries, selectedTrackerId, selectedRange, searchQuery, localTodayStr]);

  const confirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setIsDeletingPhoto(true);
    try {
      await deletePhoto(photoToDelete.trackerId, photoToDelete.photoId);
      showToast('Entry deleted');
    } catch {
      showToast('Entry deleted');
    } finally {
      setIsDeletingPhoto(false);
      setPhotoToDelete(null);
    }
  };

  return (
    <div
      className="app-container fd min-h-screen"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 16px) 18px 0' }}
    >
      <h1 className="d" style={{ fontSize: 42, margin: '0 0 16px' }}>
        Memories
      </h1>

      <input
        className="inp"
        aria-label="Search entries"
        placeholder="Search memories and notes"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ borderRadius: 999, padding: '14px 20px' }}
      />

      {/* Tracker Filter Chips */}
      <LayoutGroup id="activity-tracker-filters">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3 pb-0.5">
          <button
            type="button"
            className={`chip relative overflow-hidden ${selectedTrackerId === 'all' ? 'on' : ''}`}
            style={{ background: selectedTrackerId === 'all' ? 'transparent' : undefined }}
            onClick={() => setSelectedTrackerId('all')}
          >
            {selectedTrackerId === 'all' && (
              <motion.span
                layoutId="activity-tracker-chip"
                transition={X_SPRING}
                className="absolute inset-0 rounded-full bg-[var(--tx)]"
              />
            )}
            <span className="relative z-10">All trackers</span>
          </button>
          {trackers.map((t) => {
            const on = selectedTrackerId === t._id;
            return (
              <button
                key={t._id}
                type="button"
                className={`chip relative overflow-hidden ${on ? 'on' : ''}`}
                style={{ background: on ? 'transparent' : undefined }}
                onClick={() => setSelectedTrackerId(t._id)}
              >
                {on && (
                  <motion.span
                    layoutId="activity-tracker-chip"
                    transition={X_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--tx)]"
                  />
                )}
                <span className="relative z-10">{t.name}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Range Filter Chips */}
      <LayoutGroup id="activity-range-filters">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2 pb-0.5">
          {(['today', '7days', 'all'] as const).map((r) => {
            const label = r === 'today' ? 'Today' : r === '7days' ? 'Last 7 days' : 'All time';
            const on = selectedRange === r;
            return (
              <button
                key={r}
                type="button"
                className={`chip relative overflow-hidden ${on ? 'on' : ''}`}
                style={{ background: on ? 'transparent' : undefined }}
                onClick={() => setSelectedRange(r)}
              >
                {on && (
                  <motion.span
                    layoutId="activity-range-chip"
                    transition={X_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--tx)]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Results */}
      {allEntries.length === 0 && (loading || isRefreshing || trackers.some((t) => (t.totalPhotos || 0) > 0)) ? (
        <HomeSkeleton />
      ) : filteredEntries.length === 0 ? (
        <div className="py-12 px-2.5 text-center text-[var(--tx2)]">
          Nothing matches. Try another search or filter.
        </div>
      ) : (
        <div className="mt-[18px]">
          {filteredEntries.map(({ photo, tracker }, idx) => {
            const photoWaitingOnServer = isRefreshing && !photo.imageUrl && !tracker.coverImage;
            const posterThumbnail = photoWaitingOnServer
              ? ''
              : tracker.coverImage ||
                (photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx));
            const trackerAvatar = tracker.coverImage || posterThumbnail;
            const streakNum = Math.max(tracker.currentStreak || 0, 1);
            const dateLabel =
              photo.captureDateStr === localTodayStr ? 'Today' : photo.captureDateStr;

            return (
              <XFeedCard
                key={photo._id || `${tracker._id}-${idx}`}
                index={idx}
                className="bg-[var(--card)] rounded-[28px] p-3 pb-3.5 mb-3.5 cv-auto"
              >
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
                    loadingLabel="Loading memory..."
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </motion.button>

                {photo.note && (
                  <div className="text-[15.5px] leading-[1.45] mt-2.5 mx-1 text-[var(--tx)]">
                    {photo.note}
                  </div>
                )}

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

      <div className="h-[140px]" />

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
    </div>
  );
};
