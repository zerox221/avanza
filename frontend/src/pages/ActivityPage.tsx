import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getImageUrl } from '../services/api';
import { Photo, Tracker } from '../types';
import { PhotoDetailModal } from '../components/common/PhotoDetailModal';
import {
  Search,
  Clock,
  ShieldCheck,
  UploadCloud,
  Calendar,
  Sparkles,
  Camera,
} from 'lucide-react';

export const ActivityPage: React.FC = () => {
  const navigate = useNavigate();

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

      if (res.success) {
        setPhotos(res.data);
        if (res.trackers) setTrackers(res.trackers);
      }
    } catch (err) {
      console.error('Failed to load activity feed:', err);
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

  return (
    <div className="app-container flex flex-col pb-[110px] min-h-screen">
      {/* Top Header */}
      <header className="px-5 pt-6 pb-3 flex flex-col gap-3 sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--bd)]">
        <h1 className="font-sora font-bold text-2xl text-[var(--tx)]">Activity</h1>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries and notes..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-xs text-[var(--tx)] placeholder-[var(--tx2)] focus:outline-none focus:border-[var(--pr)]"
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
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[var(--pr)] text-white shadow-sm'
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
                  ? 'bg-[var(--tx)] text-[var(--bg)] font-bold'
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
                      ? 'bg-[var(--tx)] text-[var(--bg)] font-bold'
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
          <div className="py-20 text-center text-xs text-[var(--tx2)] font-mono animate-pulse">
            Loading activity log...
          </div>
        ) : photos.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]">
              <Clock size={24} />
            </div>
            <span className="font-sora font-semibold text-sm text-[var(--tx)]">
              No photo entries found
            </span>
            <p className="text-xs text-[var(--tx2)] max-w-xs">
              Every photograph you capture creates a verified entry in your activity journal.
            </p>
          </div>
        ) : (
          photos.map((item) => (
            <div
              key={item._id}
              onClick={() => setSelectedPhoto(item)}
              className="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--bd)] flex items-center gap-3.5 shadow-sm hover:border-[var(--pr)]/40 transition-colors cursor-pointer group"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[var(--bd)] bg-black/40 relative">
                <img
                  src={getImageUrl(item.imageUrl)}
                  alt={`Day ${item.dayNumber}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              {/* Details */}
              <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--pr)] truncate">
                  {item.trackerName}
                </span>

                <div className="flex items-center gap-2">
                  <span className="font-sora font-bold text-sm text-[var(--tx)]">
                    {new Date(item.captureDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span className="text-xs text-[var(--tx2)]">
                    {item.captureTimeStr}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-medium text-[#C6F04A] bg-[var(--chip)] px-2 py-0.5 rounded-full flex items-center gap-1">
                    {item.source === 'gallery' ? (
                      <>
                        <UploadCloud size={10} /> Gallery upload
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={10} /> Verified capture
                      </>
                    )}
                  </span>
                  {item.note && (
                    <span className="text-xs text-[var(--tx2)] truncate">
                      • {item.note}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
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
    </div>
  );
};
