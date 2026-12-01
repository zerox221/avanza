/**
 * Proofly Pro - Trackers List Screen
 * Follows Page 2, 6, 8 of Proofly Pro Specification
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker } from '../types';
import {
  Plus,
  Play,
  Pause,
  Edit2,
  Trash2,
  Flame,
  Camera,
  ArrowRight,
} from 'lucide-react';

export const MyProgressPage: React.FC = () => {
  const navigate = useNavigate();
  const { trackers, loading, updateTrackerStatus, deleteTracker, refreshDashboard } = useDashboard();
  const [trackerToDelete, setTrackerToDelete] = useState<Tracker | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const togglePause = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'paused' ? 'active' : 'paused';
    try {
      await updateTrackerStatus(id, nextStatus as any);
      refreshDashboard(true);
    } catch (err) {
      console.error('Failed to update tracker status:', err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!trackerToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTracker(trackerToDelete._id);
      setTrackerToDelete(null);
      refreshDashboard(true);
    } catch (err) {
      console.error('Failed to delete tracker:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="app-container min-h-screen flex flex-col pb-[90px] bg-[var(--bg)] text-[var(--tx)]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          <h1 className="font-bold text-xl text-[var(--tx)]">
            Trackers
          </h1>

          <motion.div whileHover={{ scale: 1.08, rotate: 90 }} whileTap={{ scale: 0.9 }}>
            <Link
              to="/new"
              aria-label="Create tracker"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
            >
              <Plus size={20} />
            </Link>
          </motion.div>
        </header>

        {/* Content */}
        <main className="p-4 flex flex-col gap-3">
          {loading && trackers.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-7 h-7 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-[var(--tx2)]">Loading your trackers...</span>
            </div>
          ) : trackers.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]">
                <Camera size={26} />
              </div>
              <div className="flex flex-col gap-1 max-w-xs">
                <h3 className="font-bold text-base text-[var(--tx)]">No trackers yet</h3>
                <p className="text-xs text-[var(--tx2)] leading-relaxed">
                  Create your first routine to start documenting daily progress photos.
                </p>
              </div>
              <Link
                to="/new"
                className="mt-2 h-12 w-full rounded-full bg-[var(--tx)] text-[var(--bg)] text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus size={16} /> New tracker
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {trackers.map((tracker, idx) => {
                  const photoSrc = tracker.coverImage || (tracker.latestPhoto
                    ? getImageUrl(tracker.latestPhoto.imageUrl)
                    : getCinematicPlaceholderUrl(idx));
                  const isPaused = tracker.status === 'paused';
                  const streak = Math.max(tracker.currentStreak || 0, tracker.totalPhotos ? 1 : 0);

                  return (
                    <motion.div
                      key={tracker._id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.045, 0.25), type: 'spring', stiffness: 360, damping: 26 }}
                      whileHover={{ y: -2 }}
                      exit={{ opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.22 } }}
                      className={`rounded-[18px] bg-[var(--card)] border border-[var(--bd)] p-4 flex flex-col gap-3 shadow-sm hover:border-[var(--tx2)]/40 transition-colors ${
                        isPaused ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {/* 44px Round Avatar */}
                        <Link
                          to={`/tracker/${tracker._id}`}
                          className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-[var(--bd)] bg-[var(--bg)] group"
                        >
                          <img
                            src={photoSrc}
                            alt={tracker.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex flex-col flex-1 min-w-0">
                          <Link
                            to={`/tracker/${tracker._id}`}
                            className="font-bold text-[15px] text-[var(--tx)] truncate hover:text-[var(--pr)] transition-colors"
                          >
                            {tracker.name}
                          </Link>

                          <span className="text-[12.5px] text-[var(--tx2)] truncate">
                            {tracker.category} · {tracker.frequency === 'weekdays' ? 'Selected weekdays' : 'Every day'}
                          </span>

                          <span className="text-xs text-[var(--tx2)] flex items-center gap-1.5 mt-0.5">
                            <Flame size={13} className="text-[var(--vt)]" />
                            <span className="font-semibold text-[var(--vt)]">
                              {streak}-day streak
                            </span>
                            <span>·</span>
                            <span>{tracker.totalPhotos || 0} days</span>
                          </span>
                        </div>

                        {/* Chevron Right */}
                        <Link
                          to={`/tracker/${tracker._id}`}
                          className="text-[var(--tx2)] hover:text-[var(--tx)] transition-colors p-1"
                        >
                          <ArrowRight size={16} />
                        </Link>
                      </div>

                      {/* Actions Row */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-[var(--bd)]/60">
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => togglePause(tracker._id, tracker.status)}
                            className="h-7 px-3.5 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                          >
                            {isPaused ? <Play size={11} /> : <Pause size={11} />}
                            {isPaused ? 'Resume' : 'Pause'}
                          </motion.button>
                          <motion.div whileTap={{ scale: 0.9 }}>
                            <Link
                              to={`/edit/${tracker._id}`}
                              className="h-7 px-3.5 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                            >
                              <Edit2 size={11} /> Edit
                            </Link>
                          </motion.div>
                          <motion.button
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => setTrackerToDelete(tracker)}
                            className="h-7 w-7 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx2)] hover:text-[var(--er)] hover:bg-[var(--er)]/10 transition-colors flex items-center justify-center"
                            title="Delete tracker"
                          >
                            <Trash2 size={12} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Bottom Big Pill Button: New tracker */}
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/new"
                  className="w-full h-12 rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-sm mt-1"
                >
                  <Plus size={16} /> New tracker
                </Link>
              </motion.div>
            </div>
          )}
        </main>

        {/* Delete Tracker Confirmation Modal */}
        <ConfirmDeleteModal
          isOpen={!!trackerToDelete}
          onClose={() => !isDeleting && setTrackerToDelete(null)}
          onConfirm={handleConfirmDelete}
          title="Delete tracker?"
          itemName={trackerToDelete?.name}
          description="All progress photographs, daily proofs, and streak history for this routine will be permanently erased."
          warningText="⚠️ This action cannot be reversed."
          confirmText="Delete forever"
          isLoading={isDeleting}
          iconType="warning"
        />
      </div>
  );
};
