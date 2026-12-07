/**
 * Proofly - My Trackers Screen
 * Exact match to Proofly.dc.html Progress / Trackers screen
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { ProoflyBuddy, getBuddyIndex } from '../components/common/ProoflyBuddy';
import { TrackersSkeleton } from '../components/common/ProoflyLoading';
import {
  X_SPRING,
  X_SOFT_SPRING,
  xListVariants,
  xItemVariants,
} from '../components/common/MotionPrimitives';
import { Tracker } from '../types';

export const MyProgressPage: React.FC = () => {
  const navigate = useNavigate();
  const { trackers, loading, updateTrackerStatus, deleteTracker } = useDashboard();
  const [trackerToDelete, setTrackerToDelete] = useState<Tracker | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const togglePause = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'paused' ? 'active' : 'paused';
    try {
      await updateTrackerStatus(id, nextStatus as any);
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
    } catch (err) {
      console.error('Failed to delete tracker:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="app-container fd min-h-screen"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 16px) 18px 0' }}
    >
      {/* Top Header */}
      <div className="flex justify-between items-end">
        <h1 className="d" style={{ fontSize: 42, margin: 0 }}>
          My
          <br />
          trackers
        </h1>

        <motion.button
          type="button"
          className="cb"
          aria-label="New tracker"
          whileHover={{ scale: 1.07, rotate: 90 }}
          whileTap={{ scale: 0.88 }}
          transition={X_SPRING}
          onClick={() => navigate('/new')}
          style={{
            width: 48,
            height: 48,
            background: 'var(--pr)',
            color: 'var(--on)',
          }}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </motion.button>
      </div>

      {/* Trackers List */}
      {loading && trackers.length === 0 ? (
        <TrackersSkeleton />
      ) : trackers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={X_SOFT_SPRING}
          className="bg-[var(--card)] rounded-[28px] p-6 mt-6 text-center flex flex-col items-center gap-3"
        >
          <ProoflyBuddy variant={0} size={84} withArms anim="bob" />
          <div className="d text-[22px]">No trackers yet</div>
          <p className="text-[14px] text-[var(--tx2)] max-w-xs">
            Create your first routine to start documenting daily progress photos.
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={xListVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-3 mt-[22px]"
        >
          <AnimatePresence>
            {trackers.map((t, idx) => {
              const isPaused = t.status === 'paused';
              const streak = Math.max(t.currentStreak || 0, t.totalPhotos ? 1 : 0);
              const totalDays = t.totalPhotos || 0;
              const buddyVariant = getBuddyIndex(t, idx);

              return (
                <motion.div
                  key={t._id}
                  layout
                  variants={xItemVariants}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.16 } }}
                  whileTap={{ scale: 0.985 }}
                  transition={X_SOFT_SPRING}
                  className={`bg-[var(--card)] rounded-[28px] p-3.5 transition-opacity ${
                    isPaused ? 'opacity-65' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/tracker/${t._id}`)}
                    className="flex items-center gap-3.5 w-full border-0 bg-transparent p-0 text-left text-[var(--tx)]"
                  >
                    <span className="w-[72px] h-[72px] rounded-[24px] bg-[var(--bg)] flex items-center justify-center shrink-0">
                      <ProoflyBuddy variant={buddyVariant} size={50} />
                    </span>

                    <span className="flex-1 min-w-0">
                      <span className="d block text-[22px] truncate">{t.name}</span>
                      <span className="block text-[13.5px] text-[var(--tx2)] mt-0.5 truncate">
                        {t.category} · {t.frequency === 'weekdays' ? 'Selected weekdays' : 'Every day'}
                      </span>
                      <span className="flex items-center gap-1.5 mt-1.5 text-[14px] font-extrabold text-[var(--vt)]">
                        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                          <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
                        </svg>
                        {isPaused ? 'Paused' : `${streak}-day streak`}
                        <span className="text-[var(--tx2)] font-medium">
                          · {totalDays} {totalDays === 1 ? 'day' : 'days'}
                        </span>
                      </span>
                    </span>

                    <span className="text-[var(--tx2)] shrink-0">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </button>

                  <div className="flex gap-2 mt-3 pl-[86px]">
                    <motion.button
                      type="button"
                      className="chip"
                      style={{ background: 'var(--bg)' }}
                      whileTap={{ scale: 0.92 }}
                      transition={X_SPRING}
                      onClick={() => togglePause(t._id, t.status)}
                    >
                      {isPaused ? 'Resume' : 'Pause'}
                    </motion.button>
                    <motion.button
                      type="button"
                      className="chip"
                      style={{ background: 'var(--bg)' }}
                      whileTap={{ scale: 0.92 }}
                      transition={X_SPRING}
                      onClick={() => navigate(`/edit/${t._id}`)}
                    >
                      Edit
                    </motion.button>
                    <motion.button
                      type="button"
                      className="chip"
                      style={{ background: 'var(--bg)', color: 'var(--er)' }}
                      whileTap={{ scale: 0.92 }}
                      transition={X_SPRING}
                      onClick={() => setTrackerToDelete(t)}
                    >
                      Delete
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <div className="mt-[22px]">
        <motion.button
          type="button"
          className="btn"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.96 }}
          transition={X_SPRING}
          onClick={() => navigate('/new')}
        >
          + New tracker
        </motion.button>
      </div>

      <div className="h-[140px]" />

      <ConfirmDeleteModal
        isOpen={!!trackerToDelete}
        onClose={() => !isDeleting && setTrackerToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete tracker?"
        itemName={trackerToDelete?.name}
        description="All progress photographs, daily proofs, and streak history for this routine will be permanently erased."
        warningText="This action cannot be reversed."
        confirmText="Delete forever"
        isLoading={isDeleting}
        iconType="warning"
      />
    </div>
  );
};
