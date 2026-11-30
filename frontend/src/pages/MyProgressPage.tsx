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
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-[var(--tx)]">
              proofly<span className="text-[var(--pr)]">.</span>
            </span>
            <span className="text-xs text-[var(--tx2)] font-medium">/ trackers</span>
          </div>

          <Link
            to="/new"
            className="h-8 px-3.5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all shadow-sm"
          >
            <Plus size={14} /> New
          </Link>
        </header>

        {/* Content */}
        <main className="p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-bold text-2xl text-[var(--tx)] tracking-[-0.02em]">
              Your Trackers
            </h1>
            <p className="text-xs text-[var(--tx2)]">
              Manage your visual progress routines and streaks.
            </p>
          </div>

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
                className="mt-2 h-10 px-6 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus size={15} /> Create tracker
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {trackers.map((tracker, idx) => {
                  const photoSrc = tracker.latestPhoto
                    ? getImageUrl(tracker.latestPhoto.imageUrl)
                    : (tracker.coverImage || getCinematicPlaceholderUrl(idx));
                  const isPaused = tracker.status === 'paused';
                  const streak = Math.max(tracker.currentStreak || 0, tracker.totalPhotos ? 1 : 0);

                  return (
                    <motion.div
                      key={tracker._id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.22 } }}
                      className={`rounded-[18px] bg-[var(--card)] border border-[var(--bd)] p-4 flex flex-col gap-3.5 shadow-sm transition-all ${
                        isPaused ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {/* Thumbnail */}
                        <Link
                          to={`/tracker/${tracker._id}`}
                          className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[var(--bd)] bg-[var(--bg)] group"
                        >
                          <img
                            src={photoSrc}
                            alt={tracker.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex flex-col flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--pr)] bg-[var(--tint)] px-2 py-0.5 rounded-full">
                              {tracker.category}
                            </span>
                            {isPaused && (
                              <span className="text-[10px] font-semibold text-[var(--tx2)] bg-[var(--chip)] px-2 py-0.5 rounded-full">
                                Paused
                              </span>
                            )}
                          </div>

                          <Link
                            to={`/tracker/${tracker._id}`}
                            className="font-bold text-base text-[var(--tx)] truncate hover:text-[var(--pr)] transition-colors mt-1"
                          >
                            {tracker.name}
                          </Link>

                          <span className="text-xs text-[var(--tx2)] flex items-center gap-1.5 mt-0.5">
                            <Flame size={13} className="text-[var(--vt)]" />
                            <span className="font-semibold text-[var(--vt)]">
                              {isPaused ? 'Paused' : `${streak}-day streak`}
                            </span>
                            <span>•</span>
                            <span>{tracker.totalPhotos || 0} photos</span>
                          </span>
                        </div>
                      </div>

                      {/* Actions Row */}
                      <div className="flex items-center justify-between pt-2 border-t border-[var(--bd)]/60">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => togglePause(tracker._id, tracker.status)}
                            className="h-7 px-3 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                          >
                            {isPaused ? <Play size={11} /> : <Pause size={11} />}
                            {isPaused ? 'Resume' : 'Pause'}
                          </button>
                          <Link
                            to={`/edit/${tracker._id}`}
                            className="h-7 px-3 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                          >
                            <Edit2 size={11} /> Edit
                          </Link>
                          <button
                            onClick={() => setTrackerToDelete(tracker)}
                            className="h-7 w-7 rounded-full bg-[var(--chip)] text-xs font-medium text-[var(--tx2)] hover:text-[var(--er)] hover:bg-[var(--er)]/10 transition-colors flex items-center justify-center"
                            title="Delete tracker"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        <Link
                          to={`/tracker/${tracker._id}`}
                          className="text-xs font-semibold text-[var(--tx2)] hover:text-[var(--tx)] flex items-center gap-0.5"
                        >
                          View <ArrowRight size={13} />
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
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
