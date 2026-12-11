/**
 * Avanza Visual Progress Tracking SaaS - Before & After Comparison Slider
 * Features interactive drag split-screen comparison, photo selectors,
 * side-by-side mode, and transformation statistics.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Columns,
  SplitSquareVertical,
  Maximize2,
  Calendar,
  Share2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Photo } from '../../types';
import { getImageUrl } from '../../services/api';

interface BeforeAfterSliderProps {
  photos: Photo[];
  trackerName: string;
  onOpenShareCard?: (beforePhoto: Photo, afterPhoto: Photo) => void;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  photos,
  trackerName,
  onOpenShareCard,
}) => {
  // Chronologically sorted (hooks always run unconditionally before early return)
  const sorted = photos && photos.length > 0
    ? [...photos].sort((a, b) => a.captureDateStr.localeCompare(b.captureDateStr))
    : [];

  const [beforeIndex, setBeforeIndex] = useState<number>(0);
  const [afterIndex, setAfterIndex] = useState<number>(Math.max(0, sorted.length - 1));
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage (0 to 100)
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPosition(percentage);
    },
    []
  );

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  if (!photos || photos.length < 2) {
    return (
      <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-8 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-[#2547E8]/10 border border-[#2547E8]/20 flex items-center justify-center text-[#2547E8] mb-3">
          <Columns className="w-6 h-6" />
        </div>
        <h3 className="font-heading font-bold text-base text-[#EEF0F2] mb-1">
          Before & After Transformation
        </h3>
        <p className="text-xs text-[#8E99A8] max-w-sm mb-4">
          Capture at least 2 daily photographs to unlock the interactive before-and-after comparison slider.
        </p>
        <span className="text-[11px] font-mono text-[#55606D]">
          Current Photos: {photos?.length || 0} / 2 required
        </span>
      </div>
    );
  }

  const beforePhoto = sorted[beforeIndex] || sorted[0];
  const afterPhoto = sorted[afterIndex] || sorted[sorted.length - 1];

  // Calculate elapsed days between the two selected photos
  const d1 = new Date(beforePhoto.captureDateStr + 'T00:00:00Z');
  const d2 = new Date(afterPhoto.captureDateStr + 'T00:00:00Z');
  const daysDifference = Math.abs(Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  const handlePointerDown = () => setIsDragging(true);
  const handlePointerUp = () => setIsDragging(false);

  return (
    <div
      className={`bg-[#16181D] border border-[#23262D] rounded-2xl p-5 shadow-lg flex flex-col gap-5 ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-black p-6' : ''
      }`}
    >
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#23262D]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading font-bold text-lg text-[#EEF0F2]">
              Before & After Comparison
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#C6F04A]/10 text-[#C6F04A] border border-[#C6F04A]/30">
              {daysDifference} Days Apart
            </span>
          </div>
          <p className="text-xs text-[#8E99A8]">Compare any two milestones in your transformation</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#101114] border border-[#23262D] rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('slider')}
              className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
                viewMode === 'slider'
                  ? 'bg-[#1D2027] text-[#EEF0F2] font-semibold'
                  : 'text-[#8E99A8] hover:text-[#EEF0F2]'
              }`}
              title="Split Slider View"
            >
              <SplitSquareVertical className="w-4 h-4" />
              <span className="hidden sm:inline">Slider</span>
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
                viewMode === 'side-by-side'
                  ? 'bg-[#1D2027] text-[#EEF0F2] font-semibold'
                  : 'text-[#8E99A8] hover:text-[#EEF0F2]'
              }`}
              title="Side by Side View"
            >
              <Columns className="w-4 h-4" />
              <span className="hidden sm:inline">Side by Side</span>
            </button>
          </div>

          {/* Share Card Trigger */}
          {onOpenShareCard && (
            <button
              onClick={() => onOpenShareCard(beforePhoto, afterPhoto)}
              className="flex items-center gap-1.5 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#101114] border border-[#23262D] rounded-lg transition-colors"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Selectors for Before & After photos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#101114] p-3 rounded-xl border border-[#23262D]">
        {/* Before Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8E99A8] bg-[#16181D] px-2 py-1 rounded border border-[#23262D]">
            Before
          </span>
          <select
            value={beforeIndex}
            onChange={(e) => setBeforeIndex(Number(e.target.value))}
            className="flex-1 bg-[#16181D] border border-[#23262D] rounded-lg px-2.5 py-1.5 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
          >
            {sorted.map((p, idx) => (
              <option key={p._id} value={idx}>
                Day {p.dayNumber} — {p.captureDateStr}
              </option>
            ))}
          </select>
        </div>

        {/* After Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C6F04A] bg-[#C6F04A]/10 px-2 py-1 rounded border border-[#C6F04A]/30">
            After
          </span>
          <select
            value={afterIndex}
            onChange={(e) => setAfterIndex(Number(e.target.value))}
            className="flex-1 bg-[#16181D] border border-[#23262D] rounded-lg px-2.5 py-1.5 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
          >
            {sorted.map((p, idx) => (
              <option key={p._id} value={idx}>
                Day {p.dayNumber} — {p.captureDateStr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Visual Display */}
      {viewMode === 'slider' ? (
        /* Split Drag Slider View */
        <div
          ref={containerRef}
          onMouseDown={handlePointerDown}
          onMouseMove={handleMouseMove}
          onTouchStart={handlePointerDown}
          onTouchMove={handleTouchMove}
          className="relative w-full h-[380px] sm:h-[480px] rounded-xl overflow-hidden select-none cursor-ew-resize bg-black border border-[#23262D]"
        >
          {/* After Image (Background Layer) */}
          <img
            src={getImageUrl(afterPhoto.imageUrl)}
            alt={`Day ${afterPhoto.dayNumber}`}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />

          {/* Before Image (Clipped Foreground Layer) */}
          <div
            className="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
            style={{ width: `${sliderPosition}%` }}
          >
            <img
              src={getImageUrl(beforePhoto.imageUrl)}
              alt={`Day ${beforePhoto.dayNumber}`}
              className="absolute inset-0 w-full h-full object-contain max-w-none"
              style={{
                width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%',
                height: '100%',
              }}
            />
          </div>

          {/* Split Divider Line & Handle */}
          <div
            className="absolute inset-y-0 w-1 bg-white shadow-2xl pointer-events-none"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#101114] border-2 border-white shadow-xl flex items-center justify-center text-white">
              <SplitSquareVertical className="w-4 h-4 text-[#C6F04A]" />
            </div>
          </div>

          {/* Badges on photos */}
          <div className="absolute top-3 left-3 bg-[#101114]/80 backdrop-blur-sm border border-[#23262D] px-2.5 py-1 rounded-lg text-left pointer-events-none">
            <span className="text-[10px] font-mono font-bold text-[#8E99A8] block">BEFORE</span>
            <span className="text-xs font-bold text-white">Day {beforePhoto.dayNumber}</span>
          </div>

          <div className="absolute top-3 right-3 bg-[#101114]/80 backdrop-blur-sm border border-[#23262D] px-2.5 py-1 rounded-lg text-right pointer-events-none">
            <span className="text-[10px] font-mono font-bold text-[#C6F04A] block">AFTER</span>
            <span className="text-xs font-bold text-white">Day {afterPhoto.dayNumber}</span>
          </div>
        </div>
      ) : (
        /* Side by Side View */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Before Card */}
          <div className="bg-[#101114] border border-[#23262D] rounded-xl overflow-hidden flex flex-col">
            <div className="p-3 border-b border-[#23262D] flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#8E99A8]">BEFORE — DAY {beforePhoto.dayNumber}</span>
              <span className="text-xs text-[#55606D]">{beforePhoto.captureDateStr}</span>
            </div>
            <div className="aspect-[4/3] bg-black">
              <img
                src={getImageUrl(beforePhoto.imageUrl)}
                alt={`Day ${beforePhoto.dayNumber}`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* After Card */}
          <div className="bg-[#101114] border border-[#23262D] rounded-xl overflow-hidden flex flex-col">
            <div className="p-3 border-b border-[#23262D] flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#C6F04A]">AFTER — DAY {afterPhoto.dayNumber}</span>
              <span className="text-xs text-[#55606D]">{afterPhoto.captureDateStr}</span>
            </div>
            <div className="aspect-[4/3] bg-black">
              <img
                src={getImageUrl(afterPhoto.imageUrl)}
                alt={`Day ${afterPhoto.dayNumber}`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
