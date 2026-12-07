/**
 * Proofly - Before & After Comparison Screen
 * Exact match to Proofly.dc.html Compare screen
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { ProoflyImage, CompareSkeleton } from '../components/common/ProoflyLoading';
import { X_SPRING } from '../components/common/MotionPrimitives';
import { Tracker, Photo } from '../types';

export const ComparePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trackers } = useDashboard();

  const cachedTracker = trackers.find((t) => t._id === id) || null;
  const [tracker, setTracker] = useState<Tracker | null>(cachedTracker);
  const [photos, setPhotos] = useState<Photo[]>(() => {
    if (cachedTracker?.photos && cachedTracker.photos.length > 0) {
      return [...cachedTracker.photos].sort((a, b) => a.captureDateStr.localeCompare(b.captureDateStr));
    }
    return [];
  });
  const [photosLoading, setPhotosLoading] = useState<boolean>(
    !cachedTracker?.photos || cachedTracker.photos.length === 0
  );

  const [beforeIndex, setBeforeIndex] = useState(0);
  const [afterIndex, setAfterIndex] = useState(Math.max(0, photos.length - 1));
  const [sliderPos, setSliderPos] = useState(50);

  useEffect(() => {
    let active = true;
    async function loadData() {
      if (!id) return;
      try {
        const [trackerRes, photosRes] = await Promise.all([
          api.getTrackerById(id),
          api.getTrackerPhotos(id),
        ]);
        if (!active) return;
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
        if (active) setPhotosLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSwap = () => {
    const tmp = beforeIndex;
    setBeforeIndex(afterIndex);
    setAfterIndex(tmp);
  };

  const beforePhoto = photos[beforeIndex] || photos[0];
  const afterPhoto = photos[afterIndex] || photos[photos.length - 1];
  const beforeUrl = beforePhoto?.imageUrl ? getImageUrl(beforePhoto.imageUrl) : getCinematicPlaceholderUrl(0);
  const afterUrl = afterPhoto?.imageUrl ? getImageUrl(afterPhoto.imageUrl) : getCinematicPlaceholderUrl(1);

  return (
    <div className="app-container fd min-h-screen">
      {/* Header */}
      <div
        className="px-4 flex items-center gap-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}
      >
        <button type="button" className="cb" aria-label="Back" onClick={() => navigate(-1)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="min-w-0">
          <div className="d text-[26px] leading-[1.05]">Before &amp; after</div>
          <div className="text-[13px] text-[var(--tx2)] truncate">
            {tracker ? tracker.name : 'Visual transformation'}
          </div>
        </div>
      </div>

      <div className="px-4 py-[18px]">
        {photos.length < 2 && (photosLoading || (tracker?.totalPhotos || 0) >= 2) ? (
          <CompareSkeleton />
        ) : photos.length < 2 ? (
          <div className="py-12 px-2.5 text-center text-[var(--tx2)]">
            Add at least two photos to compare your progress.
          </div>
        ) : (
          <>
            {/* Interactive Clipped Before & After Stage */}
            <div className="relative h-[440px] rounded-[32px] overflow-hidden bg-[var(--card)]">
              <ProoflyImage
                src={beforeUrl}
                alt="Before"
                showBuddyPlaceholder
                loadingLabel="Loading photo..."
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 overflow-hidden z-[2]"
                style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
              >
                <ProoflyImage
                  src={afterUrl}
                  alt="After"
                  showBuddyPlaceholder
                  loadingLabel="Loading photo..."
                  className="w-full h-full object-cover"
                />
              </div>

              <div
                className="absolute top-0 bottom-0 w-[3px] bg-[var(--bg)]"
                style={{ left: `${sliderPos}%` }}
              />

              <div
                className="absolute left-3 top-3 px-3 py-1.5 rounded-full text-white text-[12.5px] font-bold"
                style={{ background: 'rgba(30,32,25,.65)' }}
              >
                Before · {beforePhoto?.captureDateStr}
              </div>

              <div
                className="absolute right-3 top-3 px-3 py-1.5 rounded-full text-white text-[12.5px] font-bold"
                style={{ background: 'rgba(30,32,25,.65)' }}
              >
                After · {afterPhoto?.captureDateStr}
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Comparison slider"
              className="w-full my-4"
              style={{ accentColor: 'var(--pr)' }}
            />

            <div className="lbl">Before</div>
            <LayoutGroup id="compare-before">
              <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2 mb-4">
                {photos.map((p, idx) => {
                  const on = idx === beforeIndex;
                  return (
                    <button
                      key={p._id || idx}
                      type="button"
                      onClick={() => setBeforeIndex(idx)}
                      className={`chip relative overflow-hidden ${on ? 'on' : ''}`}
                      style={{ background: on ? 'transparent' : undefined }}
                    >
                      {on && (
                        <motion.span
                          layoutId="compare-before-chip"
                          transition={X_SPRING}
                          className="absolute inset-0 rounded-full bg-[var(--tx)]"
                        />
                      )}
                      <span className="relative z-10">
                        {p.captureDateStr?.split('-').slice(1).join('/') || `Day ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="lbl">After</div>
            <LayoutGroup id="compare-after">
              <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2 mb-[18px]">
                {photos.map((p, idx) => {
                  const on = idx === afterIndex;
                  return (
                    <button
                      key={p._id || idx}
                      type="button"
                      onClick={() => setAfterIndex(idx)}
                      className={`chip relative overflow-hidden ${on ? 'on' : ''}`}
                      style={{ background: on ? 'transparent' : undefined }}
                    >
                      {on && (
                        <motion.span
                          layoutId="compare-after-chip"
                          transition={X_SPRING}
                          className="absolute inset-0 rounded-full bg-[var(--tx)]"
                        />
                      )}
                      <span className="relative z-10">
                        {p.captureDateStr?.split('-').slice(1).join('/') || `Day ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <motion.button
              type="button"
              className="btn2"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.96 }}
              transition={X_SPRING}
              onClick={handleSwap}
            >
              Swap photos
            </motion.button>
          </>
        )}
      </div>

      <div className="h-[140px]" />
    </div>
  );
};
