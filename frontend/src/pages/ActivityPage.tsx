import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api, getImageUrl } from '../services/api';
import { Photo } from '../types';
import { PhotoDetailModal } from '../components/common/PhotoDetailModal';
import {
  Search,
  Clock,
  ShieldCheck,
  UploadCloud,
  Calendar,
  Sparkles,
  Camera,
  ChevronRight,
} from 'lucide-react';

export const ActivityPage: React.FC = () => {
  const [photos, setPhotos] = useState<any[]>([]);
  const [trackers, setTrackers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('all');
  const [selectedRange, setSelectedRange] = useState<'today' | '7days' | 'all'>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const fetchActivity = async () => {
    try {
      setLoading(true);
      const res = await api.getActivityFeed({
        search: search.trim() || undefined,
        trackerId: selectedTrackerId !== 'all' ? selectedTrackerId : undefined,
        range: selectedRange,
      });

      if (res && res.success) {
        setPhotos(Array.isArray(res.data) ? res.data : []);
        if (Array.isArray(res.trackers)) setTrackers(res.trackers);
      } else {
        setPhotos([]);
      }
    } catch (err) {
      console.error('Failed to load activity feed:', err);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, [selectedTrackerId, selectedRange]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchActivity();
  };

  const parseSafeDate = (dateStr?: string) => {
    if (!dateStr) return 'Recent';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="app-container flex flex-col pb-[110px] min-h-screen"
    >
      {/* Top Header */}
      <header className="px-5 pt-6 pb-3 flex flex-col gap-3 sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--bd)]">
        <div className="flex items-center justify-between">
          <h1 className="font-sora font-bold text-2xl text-[var(--tx)]">Activity</h1>
          <span className="text-xs text-[var(--tx2)] font-mono font-medium">
            {photos.length} {photos.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries, notes, and journeys..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-xs text-[var(--tx)] placeholder-[var(--tx2)] focus:outline-none focus:border-[var(--pr)] transition-colors shadow-sm"
          />
          <Search size={16} className="absolute left-3.5 top-3 text-[var(--tx2)]" />
        </form>

        {/* Range Filter Chips */}
        <div className="flex items-center gap-1.5 pt-1">
          {[
            { id: 'today', label: 'Today' },
            { id: '7days', label: 'Last 7 days' },
            { id: 'all', label: 'All time' },
          ].map((r) => {
            const isSelected = selectedRange === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedRange(r.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[var(--pr)] text-white shadow-sm shadow-[var(--pr)]/20 scale-[1.02]'
                    : 'bg-[var(--chip)] text-[var(--tx2)] hover:text-[var(--tx)]'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Tracker Filter Chips */}
        {trackers.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
            <button
              onClick={() => setSelectedTrackerId('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedTrackerId === 'all'
                  ? 'bg-[var(--tx)] text-[var(--bg)] font-bold shadow-sm'
                  : 'bg-[var(--chip)] text-[var(--tx2)] hover:text-[var(--tx)]'
              }`}
            >
              All trackers
            </button>
            {trackers.map((t) => {
              const isSelected = selectedTrackerId === t._id;
              return (
                <button
                  key={t._id}
                  onClick={() => setSelectedTrackerId(t._id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-[var(--tx)] text-[var(--bg)] font-bold shadow-sm'
                      : 'bg-[var(--chip)] text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Activity Timeline List */}
      <main className="px-5 py-4 flex flex-col gap-3">
        {loading ? (
          <div className="py-24 text-center text-xs text-[var(--tx2)] font-mono animate-pulse flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
            <span>Loading activity journal...</span>
          </div>
        ) : photos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16 text-center flex flex-col items-center gap-3 bg-[var(--card)] rounded-3xl border border-[var(--bd)] p-6 my-4 shadow-sm"
          >
            <div className="w-14 h-14 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]">
              <Clock size={24} />
            </div>
            <span className="font-sora font-semibold text-sm text-[var(--tx)]">
              No photo entries found
            </span>
            <p className="text-xs text-[var(--tx2)] max-w-xs leading-relaxed">
              Every photograph you capture creates a verified, timestamped entry in this activity journal.
            </p>
            <Link
              to="/capture"
              className="mt-2 px-5 h-10 rounded-xl bg-[var(--pr)] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[var(--pr)]/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Camera size={14} /> Capture today
            </Link>
          </motion.div>
        ) : (
          <AnimatePresence>
            {photos.map((item, idx) => (
              <motion.div
                key={item._id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.3) }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedPhoto(item)}
                className="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--bd)] flex items-center gap-3.5 shadow-sm hover:border-[var(--pr)]/40 transition-colors cursor-pointer group"
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[var(--bd)] bg-black/40 relative">
                  <img
                    src={getImageUrl(item.imageUrl)}
                    alt={`Day ${item.dayNumber || 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-1 left-1 px-1.5 py-0.2 rounded-full bg-black/75 text-[9px] font-mono font-bold text-white leading-none">
                    D{item.dayNumber || 1}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--pr)] truncate">
                      {item.trackerName || 'Journey'}
                    </span>
                    <span className="text-[10px] text-[var(--tx2)] font-mono">
                      {item.captureTimeStr || ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-sora font-bold text-sm text-[var(--tx)]">
                      {parseSafeDate(item.captureDateStr)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] font-medium text-[#C6F04A] bg-[var(--chip)] px-2 py-0.5 rounded-full flex items-center gap-1">
                      {item.source === 'gallery' ? (
                        <>
                          <UploadCloud size={9} /> Gallery
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={9} /> Verified
                        </>
                      )}
                    </span>
                    {item.note ? (
                      <span className="text-xs text-[var(--tx2)] truncate">
                        • {item.note}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--tx2)]/60 italic truncate">
                        • Daily proof recorded
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight size={16} className="text-[var(--tx2)] group-hover:text-[var(--tx)] transition-colors shrink-0" />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </main>

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onNoteUpdated={fetchActivity}
        />
      )}
    </motion.div>
  );
};
