import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Tracker, Photo } from '../types';
import { BeforeAfterSlider } from '../components/comparison/BeforeAfterSlider';
import {
  X,
  ArrowLeft,
  Columns,
  Share2,
  Calendar,
  Sparkles,
  ArrowRightLeft,
} from 'lucide-react';

export const ComparePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        setLoading(true);
        const [trackerRes, photosRes] = await Promise.all([
          api.getTrackerById(id),
          api.getTrackerPhotos(id),
        ]);
        if (trackerRes.success && trackerRes.data) setTracker(trackerRes.data);
        if (photosRes.success && photosRes.data) setPhotos(photosRes.data);
      } catch (err) {
        console.error('Failed to load comparison data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  return (
    <div className="app-container flex flex-col pb-[110px] min-h-screen">
      {/* Top Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 z-30 bg-[var(--bg)]/90 backdrop-blur-md border-b border-[var(--bd)]">
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="flex flex-col items-center">
          <h1 className="font-sora font-bold text-base text-[var(--tx)]">
            Before & After
          </h1>
          <span className="text-[11px] text-[var(--tx2)]">
            {tracker?.name || 'Visual Progress'}
          </span>
        </div>

        <Link
          to={`/tracker/${id}/share`}
          aria-label="Share"
          className="w-10 h-10 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors"
        >
          <Share2 size={17} />
        </Link>
      </header>

      {/* Main Content */}
      <main className="px-5 py-5 flex flex-col gap-5 flex-1">
        {loading ? (
          <div className="py-24 text-center text-xs font-mono text-[var(--tx2)] animate-pulse">
            Loading transformation evidence...
          </div>
        ) : photos.length < 2 ? (
          <div className="py-16 text-center flex flex-col items-center gap-3 bg-[var(--card)] border border-[var(--bd)] rounded-[24px] p-6">
            <div className="w-14 h-14 rounded-2xl bg-[var(--chip)] flex items-center justify-center text-[var(--pr)]">
              <Columns size={26} />
            </div>
            <h3 className="font-sora font-bold text-base text-[var(--tx)]">
              Comparison requires at least 2 photographs
            </h3>
            <p className="text-xs text-[var(--tx2)] max-w-xs leading-relaxed">
              Capture one photo each day. Once you have two or more captured days, you can slide and compare your visual transformation.
            </p>
            <Link
              to="/capture"
              state={{ trackerId: id }}
              className="mt-2 px-5 h-11 rounded-xl bg-[var(--pr)] text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-[var(--pr)]/25 hover:scale-105 active:scale-95 transition-all"
            >
              Capture photo
            </Link>
          </div>
        ) : (
          <BeforeAfterSlider
            photos={photos}
            trackerName={tracker?.name || 'My Progress'}
            onOpenShareCard={() => navigate(`/tracker/${id}/share`)}
          />
        )}
      </main>
    </div>
  );
};
