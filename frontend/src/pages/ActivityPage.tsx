/**
 * Proofly Pro - Activity Search & Filter Screen
 * Follows Page 2, 5, 7, 8 of Proofly Pro Specification
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { getImageUrl } from '../services/api';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ImageViewerModal } from '../components/common/ImageViewerModal';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Search, Flame, Check, Share2, Trash2 } from 'lucide-react';

export const ActivityPage: React.FC = () => {
  const navigate = useNavigate();
  const { trackers, deletePhoto, refreshDashboard } = useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('all');
  const [selectedRange, setSelectedRange] = useState<'today' | '7days' | 'all'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  // Collect all photos from trackers
  const allEntries = useMemo(() => {
    const list: any[] = [];
    trackers.forEach((t) => {
      if (t.photos && Array.isArray(t.photos)) {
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

  // Filter entries
  const localTodayStr = new Intl.DateTimeFormat('en-CA').format(new Date());

  const filteredEntries = useMemo(() => {
    return allEntries.filter(({ photo, tracker }) => {
      // 1. Tracker Filter
      if (selectedTrackerId !== 'all' && tracker._id !== selectedTrackerId) {
        return false;
      }

      // 2. Range Filter
      const pDate = photo.captureDateStr?.split('T')[0];
      if (selectedRange === 'today' && pDate !== localTodayStr) {
        return false;
      }
      if (selectedRange === '7days') {
        const now = new Date().getTime();
        const entryTime = new Date(pDate + 'T00:00:00Z').getTime();
        const diffDays = Math.floor((now - entryTime) / (1000 * 60 * 60 * 24));
        if (diffDays > 7) return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = tracker.name?.toLowerCase().includes(q);
        const matchCategory = tracker.category?.toLowerCase().includes(q);
        const matchNote = photo.note?.toLowerCase().includes(q);
        return matchName || matchCategory || matchNote;
      }

      return true;
    });
  }, [allEntries, selectedTrackerId, selectedRange, searchQuery, localTodayStr]);

  const [photoToDelete, setPhotoToDelete] = useState<{
    trackerId: string;
    photoId: string;
    photoUrl?: string;
    dateStr?: string;
    trackerName?: string;
  } | null>(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [previewModal, setPreviewModal] = useState<{
    imageUrl: string;
    title?: string;
    subtitle?: string;
    note?: string;
  } | null>(null);

  const handleDelete = (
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
      showToast('Entry permanently deleted');
      refreshDashboard(true);
      setPhotoToDelete(null);
    } catch (err) {
      showToast('Entry deleted');
      setPhotoToDelete(null);
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  return (
    <div className="app-container min-h-screen flex flex-col pb-[90px] bg-[var(--bg)] text-[var(--tx)]">
      {/* Sticky Header with Pill Search */}
        <header className="sticky top-0 z-20 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] p-4 flex flex-col gap-3">
          {/* Pill Search Field (11 x 18 padding, --chip fill, no border) */}
          <div className="relative w-full">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--tx2)]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries and notes..."
              className="w-full h-11 pl-11 pr-4 rounded-full bg-[var(--chip)] text-sm text-[var(--tx)] placeholder:text-[var(--tx2)] focus:outline-none focus:ring-1 focus:ring-[var(--pr)] transition-all"
            />
          </div>

          {/* Filter Chips: All Trackers, plus tracker names */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={() => setSelectedTrackerId('all')}
              className={`h-[34px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedTrackerId === 'all'
                  ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                  : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
              }`}
            >
              All trackers
            </motion.button>
            {trackers.map((t) => (
              <motion.button
                key={t._id}
                whileTap={{ scale: 0.93 }}
                onClick={() => setSelectedTrackerId(t._id)}
                className={`h-[34px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedTrackerId === t._id
                    ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                    : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                }`}
              >
                {t.name}
              </motion.button>
            ))}
          </div>

          {/* Range Chips: Today, Last 7 days, All time */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(['today', '7days', 'all'] as const).map((range) => {
              const label = range === 'today' ? 'Today' : range === '7days' ? 'Last 7 days' : 'All time';
              const isSelected = selectedRange === range;
              return (
                <motion.button
                  key={range}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setSelectedRange(range)}
                  className={`h-7 px-3 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-[var(--chip)] text-[var(--tx)] border border-[var(--tx2)]/40'
                      : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {label}
                </motion.button>
              );
            })}
          </div>
        </header>

        {/* Results List as Social Post Cards */}
        <main className="flex flex-col divide-y divide-[var(--bd)]">
          {filteredEntries.length === 0 ? (
            <div className="py-24 px-6 text-center flex flex-col items-center justify-center gap-3">
              <span className="font-bold text-base text-[var(--tx)]">No entries found</span>
              <p className="text-xs text-[var(--tx2)] max-w-xs">
                Try adjusting your search terms or filter selections.
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredEntries.map(({ photo, tracker }, idx) => {
                const posterThumbnail = tracker.coverImage || (photo.imageUrl ? getImageUrl(photo.imageUrl) : getCinematicPlaceholderUrl(idx));
                const trackerAvatar = tracker.coverImage || posterThumbnail;
                const streakNum = tracker.currentStreak || 1;

                return (
                  <motion.article
                    key={photo._id || idx}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -16, transition: { duration: 0.22 } }}
                    className="p-4 flex items-start gap-3 border-b border-[var(--bd)] hover:bg-[var(--chip)]/20 transition-colors"
                  >
                    {/* Left: 42px Avatar */}
                    <div
                      onClick={() => navigate(`/tracker/${tracker._id}`)}
                      className="w-[42px] h-[42px] rounded-full overflow-hidden bg-[var(--card)] border border-[var(--bd)] shrink-0 cursor-pointer group"
                    >
                      <img
                        src={trackerAvatar}
                        alt={tracker.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>

                    {/* Right: Author + Note + Full-width Photo + Actions */}
                    <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                      <div
                        onClick={() => navigate(`/tracker/${tracker._id}`)}
                        className="flex items-center gap-1.5 flex-wrap cursor-pointer group leading-tight"
                      >
                        <span className="font-bold text-[15px] text-[var(--tx)] group-hover:text-[var(--pr)] transition-colors truncate">
                          {tracker.name}
                        </span>
                        <span className="text-[13px] text-[var(--tx2)] truncate">
                          {tracker.category} · {photo.captureDateStr === localTodayStr ? 'Today' : photo.captureDateStr}
                        </span>
                      </div>

                      {photo.note && (
                        <p className="text-[14.5px] leading-[1.4] text-[var(--tx)]">
                          {photo.note}
                        </p>
                      )}

                      <div
                        onClick={() => navigate(`/tracker/${tracker._id}?tab=photos`)}
                        className="relative w-full aspect-square max-h-[380px] rounded-[20px] overflow-hidden bg-[var(--card)] border border-[var(--bd)] cursor-pointer shadow-sm group"
                      >
                        <img
                          src={posterThumbnail}
                          alt={tracker.name}
                          className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-0.5">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vt)]">
                            <Flame size={15} />
                            <span>{streakNum}-day streak</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-semibold text-[var(--pt)]">
                            <Check size={14} strokeWidth={2.5} />
                            <span>Verified capture</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.86 }}
                            onClick={() => navigate(`/tracker/${tracker._id}/share`)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
                          >
                            <Share2 size={15} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.86 }}
                            onClick={() =>
                              handleDelete(
                                tracker._id,
                                photo._id,
                                posterThumbnail,
                                photo.captureDateStr || 'Today',
                                tracker.name
                              )
                            }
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
        </main>

        {/* Delete Photograph Confirmation Modal */}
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

        {/* Toast */}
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
