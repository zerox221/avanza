/**
 * Proofly Pro - Before & After Comparison Screen
 * Follows Page 2, 7, 9 of Proofly Pro Specification
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker, Photo } from '../types';
import {
  ArrowLeft,
  Share2,
  ArrowRightLeft,
  Columns,
  Camera,
} from 'lucide-react';

export const ComparePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  const [beforeIndex, setBeforeIndex] = useState(0);
  const [afterIndex, setAfterIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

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
        if (photosRes.success && photosRes.data && photosRes.data.length > 0) {
          const sorted = [...photosRes.data].sort((a, b) => a.captureDateStr.localeCompare(b.captureDateStr));
          setPhotos(sorted);
          setBeforeIndex(0);
          setAfterIndex(sorted.length - 1);
        }
      } catch (err) {
        console.error('Failed to load comparison data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pct);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX);
  };

  const handleSwap = () => {
    const temp = beforeIndex;
    setBeforeIndex(afterIndex);
    setAfterIndex(temp);
  };

  const beforePhoto = photos[beforeIndex] || photos[0];
  const afterPhoto = photos[afterIndex] || photos[photos.length - 1];

  const beforeUrl = beforePhoto?.imageUrl ? getImageUrl(beforePhoto.imageUrl) : getCinematicPlaceholderUrl(0);
  const afterUrl = afterPhoto?.imageUrl ? getImageUrl(afterPhoto.imageUrl) : getCinematicPlaceholderUrl(1);

  return (
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col pb-[60px] bg-[var(--bg)] text-[var(--tx)]">
        {/* Header with Back, Title, Tracker Name & Share */}
        <header className="sticky top-0 z-30 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx)] hover:bg-[var(--chip)] transition-colors shrink-0 -ml-1"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[var(--tx)] truncate leading-snug">
                Before & after
              </span>
              <span className="text-[11px] text-[var(--tx2)] leading-none truncate">
                {tracker ? tracker.name : 'Visual transformation'}
              </span>
            </div>
          </div>

          <Link
            to={`/tracker/${id}/share`}
            aria-label="Share"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
          >
            <Share2 size={17} />
          </Link>
        </header>

        {/* Main Content */}
        <main className="p-4 flex flex-col gap-5 flex-1">
          {loading ? (
            <div className="py-24 text-center text-xs font-mono text-[var(--tx2)] animate-pulse">
              Loading transformation photos...
            </div>
          ) : photos.length < 2 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3.5 bg-[var(--card)] border border-[var(--bd)] rounded-[22px] p-6">
              <div className="w-14 h-14 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)]">
                <Columns size={26} />
              </div>
              <h3 className="font-bold text-base text-[var(--tx)]">
                Requires at least 2 photographs
              </h3>
              <p className="text-xs text-[var(--tx2)] max-w-xs leading-relaxed">
                Capture daily photos to see and slide your before-and-after visual progress.
              </p>
              <Link
                to="/capture"
                state={{ trackerId: id }}
                className="mt-2 h-10 px-5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Camera size={14} /> Capture photo
              </Link>
            </div>
          ) : (
            <>
              {/* Top date labels */}
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--tx2)] px-1">
                <span className="bg-[var(--chip)] px-2.5 py-1 rounded-full text-[var(--tx)]">
                  Before • {beforePhoto?.captureDateStr}
                </span>
                <span className="bg-[var(--chip)] px-2.5 py-1 rounded-full text-[var(--tx)]">
                  After • {afterPhoto?.captureDateStr}
                </span>
              </div>

              {/* Interactive Split Slider */}
              <div
                ref={containerRef}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onMouseMove={handleMouseMove}
                onTouchStart={() => setIsDragging(true)}
                onTouchEnd={() => setIsDragging(false)}
                onTouchMove={handleTouchMove}
                className="relative w-full aspect-[3/4] rounded-[20px] overflow-hidden bg-[var(--card)] border border-[var(--bd)] select-none cursor-ew-resize shadow-md"
              >
                {/* AFTER Image (Full background) */}
                <img
                  src={afterUrl}
                  alt="After"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* BEFORE Image (Clipped overlay) */}
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ width: `${sliderPos}%` }}
                >
                  <img
                    src={beforeUrl}
                    alt="Before"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{ width: `${containerRef.current?.offsetWidth || 400}px`, maxWidth: 'none' }}
                  />
                </div>

                {/* Divider Line & Circular Handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-lg border-2 border-black/20 flex items-center justify-center text-black pointer-events-auto">
                    <ArrowRightLeft size={13} strokeWidth={2.5} />
                  </div>
                </div>
              </div>

              {/* Date Chips Selectors */}
              <div className="flex flex-col gap-3 pt-2">
                {/* BEFORE Chips */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--tx2)]">
                    BEFORE
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {photos.map((p, idx) => {
                      const isSel = idx === beforeIndex;
                      return (
                        <button
                          key={p._id || idx}
                          onClick={() => setBeforeIndex(idx)}
                          className={`h-7 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                            isSel
                              ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                              : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                          }`}
                        >
                          {p.captureDateStr?.split('-').slice(1).join('/') || `Day ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* AFTER Chips */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--tx2)]">
                    AFTER
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {photos.map((p, idx) => {
                      const isSel = idx === afterIndex;
                      return (
                        <button
                          key={p._id || idx}
                          onClick={() => setAfterIndex(idx)}
                          className={`h-7 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                            isSel
                              ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                              : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                          }`}
                        >
                          {p.captureDateStr?.split('-').slice(1).join('/') || `Day ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Swap Button */}
                <button
                  onClick={handleSwap}
                  className="mt-1 h-10 rounded-full border border-[var(--bd)] bg-[var(--chip)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bd)] flex items-center justify-center gap-2 transition-colors"
                >
                  <ArrowRightLeft size={14} /> Swap before & after
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
