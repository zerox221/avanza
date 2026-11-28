import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, getImageUrl } from '../services/api';
import { Tracker } from '../types';
import { IllustratedPlaceholder } from '../components/common/IllustratedPlaceholder';
import {
  Plus,
  Play,
  Pause,
  Edit2,
  Calendar,
  Flame,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const MyProgressPage: React.FC = () => {
  const [trackers, setTrackers] = useState<Tracker[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchTrackers = async () => {
    try {
      setLoading(true);
      const res = await api.getTrackers();
      if (res.success && res.data) {
        setTrackers(res.data);
      }
    } catch (err) {
      console.error('Failed to load trackers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackers();
  }, []);

  const togglePause = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'paused' ? 'active' : 'paused';
    try {
      await api.updateTrackerStatus(id, nextStatus as any);
      setTrackers((prev) =>
        prev.map((t) => (t._id === id ? { ...t, status: nextStatus as any } : t))
      );
    } catch (err) {
      console.error('Failed to update tracker status:', err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="app-container flex flex-col pb-[110px] min-h-screen"
    >
      {/* Top Header */}
      <header className="px-5 pt-6 pb-4 flex flex-col gap-1 sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--bd)]">
        <h1 className="font-sora font-bold text-2xl text-[var(--tx)]">My Progress</h1>
        <p className="text-xs text-[var(--tx2)]">Everything you are documenting.</p>
      </header>

      {/* Main List */}
      <main className="px-5 py-5 flex flex-col gap-4">
        {loading ? (
          <div className="py-20 text-center text-sm text-[var(--tx2)] font-mono animate-pulse">
            Loading your journeys...
          </div>
        ) : trackers.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--pr)]">
              <Sparkles size={28} />
            </div>
            <div className="flex flex-col gap-1 max-w-xs">
              <h3 className="font-sora font-bold text-lg text-[var(--tx)]">No trackers yet</h3>
              <p className="text-xs text-[var(--tx2)] leading-relaxed">
                Start your first progress journey today. Daily photos become your proof of transformation.
              </p>
            </div>
            <Link
              to="/create"
              className="mt-2 h-[52px] px-8 rounded-xl bg-[var(--pr)] text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-[var(--pr)]/25 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Plus size={18} /> + New progress
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {trackers.map((tracker, idx) => {
                const photoUrl = tracker.latestPhoto ? getImageUrl(tracker.latestPhoto.imageUrl) : null;
                const isPaused = tracker.status === 'paused';

                return (
                  <div
                    key={tracker._id}
                    className={`rounded-[20px] bg-[var(--card)] border border-[var(--bd)] p-4 flex flex-col gap-3 shadow-sm transition-all ${
                      isPaused ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Thumbnail */}
                      <Link
                        to={`/tracker/${tracker._id}`}
                        className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-[var(--bd)] relative group"
                      >
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={tracker.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <IllustratedPlaceholder paletteIndex={idx} className="w-full h-full object-cover" />
                        )}
                      </Link>

                      {/* Details */}
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C6F04A] bg-[var(--chip)] px-2 py-0.5 rounded-full">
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
                          className="font-sora font-bold text-base text-[var(--tx)] truncate hover:text-[var(--pr)] transition-colors mt-0.5"
                        >
                          {tracker.name}
                        </Link>
                        <span className="text-xs text-[var(--tx2)] flex items-center gap-1 mt-0.5">
                          <Flame size={13} className="text-[#5F31C4]" />
                          {isPaused ? 'Paused' : `${tracker.currentStreak || 0}-day streak`} • {tracker.totalPhotos || 0} photos
                        </span>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--bd)]/60">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => togglePause(tracker._id, tracker.status)}
                          className="px-3 py-1.5 rounded-lg bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                        >
                          {isPaused ? <Play size={12} /> : <Pause size={12} />}
                          {isPaused ? 'Resume' : 'Pause'}
                        </button>
                        <Link
                          to={`/edit/${tracker._id}`}
                          className="px-3 py-1.5 rounded-lg bg-[var(--chip)] text-xs font-medium text-[var(--tx)] hover:bg-[var(--bd)] transition-colors flex items-center gap-1"
                        >
                          <Edit2 size={12} /> Edit
                        </Link>
                      </div>

                      <Link
                        to={`/tracker/${tracker._id}`}
                        className="text-xs font-semibold text-[var(--pr)] hover:underline flex items-center gap-1"
                      >
                        Details <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              to="/create"
              className="mt-3 h-[52px] rounded-xl bg-[var(--pr)] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[var(--pr)]/25 hover:scale-[1.01] active:scale-95 transition-all"
            >
              <Plus size={18} /> + New progress
            </Link>
          </>
        )}
      </main>
    </motion.div>
  );
};
