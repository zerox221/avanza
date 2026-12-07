/**
 * Proofly - Share Streak Screen
 * Combines the new Proofly.dc.html shell & Hills Grid cards (Cream / Green / Night)
 * AND preserves the 4 custom Zaz cards (Scarlet, 3D Hape, Cyber, Editorial) with user profile/poster switcher.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { toPng } from 'html-to-image';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { X_SPRING, X_SOFT_SPRING, XToastPill } from '../components/common/MotionPrimitives';
import { Tracker, Photo } from '../types';
import {
  ScarletPassCard,
  HapeCollectibleCard,
  CyberpunkHoloCard,
  EditorialAuraCard,
} from '../components/share/MembershipCards';

type CardStyle = 'cream' | 'green' | 'night' | 'red' | 'blue' | 'cyber' | 'luxe';

const HILLS_THEMES = {
  cream: {
    bg: '#F3F0DD',
    fg: '#1E2019',
    acc: '#2F8F45',
    sub: '#5E6052',
    on: '#9CD3A4',
    ph: '#2F8F45',
    off: '#D5D2B8',
    h1: '#9CD3A4',
    h2: '#E8C13A',
  },
  green: {
    bg: '#4CBB5F',
    fg: '#10200F',
    acc: '#10200F',
    sub: '#1F5A2B',
    on: '#1F5A2B',
    ph: '#10200F',
    off: 'rgba(16,32,15,0.15)',
    h1: '#F3F0DD',
    h2: '#2F8F45',
  },
  night: {
    bg: '#1B1C18',
    fg: '#F3F0DD',
    acc: '#4CBB5F',
    sub: '#A8A895',
    on: '#2F7A3E',
    ph: '#4CBB5F',
    off: 'rgba(255,255,255,0.12)',
    h1: '#4CBB5F',
    h2: '#2F8F45',
  },
};

export const ShareStreakPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { trackers } = useDashboard();

  const cachedTracker = trackers.find((t) => t._id === id) || null;
  const [tracker, setTracker] = useState<Tracker | null>(cachedTracker);
  const [photos, setPhotos] = useState<Photo[]>(cachedTracker?.photos || []);
  const [selectedStyle, setSelectedStyle] = useState<CardStyle>('cream');
  const [photoSource, setPhotoSource] = useState<'avatar' | 'poster'>('avatar');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        const [trackerRes, photosRes] = await Promise.all([
          api.getTrackerById(id),
          api.getTrackerPhotos(id),
        ]);
        if (trackerRes.success && trackerRes.data) setTracker(trackerRes.data);
        if (photosRes.success && photosRes.data) setPhotos(photosRes.data);
      } catch (err) {
        console.error('Failed to load share data:', err);
      }
    }
    loadData();
  }, [id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const streak = Math.max(tracker?.currentStreak || 0, photos.length > 0 ? photos.length : 1);
  const longest = Math.max(tracker?.longestStreak || streak, streak);
  const totalPhotos = photos.length || (tracker?.totalPhotos ?? streak);
  const consistency = tracker?.completionRate || 100;

  const userAvatar = user?.avatar;
  const trackerPoster =
    tracker?.coverImage ||
    (photos.length > 0 && photos[photos.length - 1]?.imageUrl
      ? getImageUrl(photos[photos.length - 1].imageUrl)
      : getCinematicPlaceholderUrl(0, 800, 800));

  const displayImage = photoSource === 'avatar' && userAvatar ? userAvatar : trackerPoster;
  const trackerName = tracker?.name || 'Daily Routine';
  const category = tracker?.category || 'Wellness';
  const currentYear = new Date().getFullYear();
  const userName = user?.name || 'MEMBER';

  // 84-day grid cells for Cream/Green/Night cards
  const gridCells = useMemo(() => {
    const photoDates = new Set(photos.map((p) => p.captureDateStr?.split('T')[0]));
    const cells: { captured: boolean }[] = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = new Intl.DateTimeFormat('en-CA').format(d);
      cells.push({ captured: photoDates.has(dStr) });
    }
    return cells;
  }, [photos]);

  const dateRangeLabel = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - 83);
    const fmt = (dt: Date) => dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return `${fmt(start)} – ${fmt(new Date())}`;
  }, []);

  const caption = `Day ${streak} of ${trackerName}. ${totalPhotos} days documented, ${consistency}% consistent. #proofly #streak #progress`;

  const handleCopyCaption = () => {
    try {
      navigator.clipboard.writeText(caption);
      showToast('Caption copied');
    } catch {
      showToast('Copy caption manually below');
    }
  };

  const generateCardDataUrl = async (): Promise<string> => {
    if (!cardRef.current) throw new Error('Card not ready');
    const isDataUrl = displayImage.startsWith('data:');
    try {
      return await toPng(cardRef.current, {
        pixelRatio: 2.5,
        cacheBust: !isDataUrl,
      });
    } catch {
      // Fallback if external fonts/CORS stylesheet causes issues
      return await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: false,
        skipFonts: true,
      });
    }
  };

  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await generateCardDataUrl();
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File(
        [blob],
        `proofly-${selectedStyle}-${trackerName.toLowerCase().replace(/\s+/g, '-')}.png`,
        { type: 'image/png' }
      );

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `My Proofly streak — ${trackerName}`,
          text: caption,
        });
        showToast('Shared!');
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: `My Proofly streak — ${trackerName}`,
          text: caption,
          url: window.location.href,
        });
        showToast('Shared!');
        return;
      }

      // Desktop / non-WebShare fallback: copy caption & download card PNG
      try {
        await navigator.clipboard.writeText(caption);
      } catch {}
      const link = document.createElement('a');
      link.download = `proofly-${selectedStyle}-${trackerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Card downloaded & caption copied!');
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      handleCopyCaption();
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await generateCardDataUrl();
      const link = document.createElement('a');
      link.download = `proofly-${selectedStyle}-${trackerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Card saved!');
    } catch {
      showToast('Export failed, screenshot the card instead.');
    } finally {
      setIsExporting(false);
    }
  };

  const isHillsCard = selectedStyle === 'cream' || selectedStyle === 'green' || selectedStyle === 'night';
  const tp = isHillsCard ? HILLS_THEMES[selectedStyle] : HILLS_THEMES.cream;

  const cardProps = {
    cardRef,
    trackerName,
    category,
    streak,
    longest,
    totalPhotos,
    consistency,
    posterImage: displayImage,
    userName,
    year: currentYear,
  };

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
        <div className="d text-[26px]">Share your streak</div>
      </div>

      <div className="px-4 py-[18px] flex flex-col items-center">
        {/* Card Preview */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedStyle}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={X_SOFT_SPRING}
          >
        {isHillsCard ? (
          <div
            ref={cardRef}
            style={{
              position: 'relative',
              width: 350,
              height: 540,
              borderRadius: 28,
              overflow: 'hidden',
              boxSizing: 'border-box',
              padding: 26,
              background: tp.bg,
              color: tp.fg,
              boxShadow: '0 20px 45px rgba(30,32,25,.18)',
            }}
          >
            {/* Layered hills */}
            <div
              style={{
                position: 'absolute',
                left: '-40%',
                width: '140%',
                height: 200,
                bottom: -98,
                borderRadius: '50%',
                background: tp.h2,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '-20%',
                width: '140%',
                height: 200,
                bottom: -122,
                borderRadius: '50%',
                background: tp.h1,
              }}
            />

            <div className="relative flex justify-between items-center text-[13px]">
              <span className="font-extrabold text-[20px] tracking-[-0.02em]">
                proofly<span style={{ color: tp.acc }}>.</span>
              </span>
              <span style={{ color: tp.sub }}>{dateRangeLabel}</span>
            </div>

            <div className="relative mt-[30px] text-center">
              <div
                className="d"
                style={{
                  fontSize: 120,
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                  color: tp.acc,
                }}
              >
                {streak}
              </div>
              <div className="text-[22px] font-extrabold mt-0.5">day streak</div>
              <div className="text-[14px] mt-2" style={{ color: tp.sub }}>
                {trackerName}
              </div>
            </div>

            {/* 84-day grid */}
            <div
              className="relative grid grid-flow-col gap-[3px] justify-center mt-[26px]"
              style={{ gridTemplateRows: 'repeat(7, 14px)' }}
            >
              {gridCells.map((c, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 4,
                    background: c.captured ? tp.ph : tp.off,
                  }}
                />
              ))}
            </div>

            <div className="relative flex justify-center gap-[26px] mt-[18px] text-[13px] font-semibold">
              <div>{totalPhotos} days</div>
              <div>{consistency}% consistent</div>
            </div>

            <div
              className="absolute left-0 right-0 bottom-4 text-center text-[12px] font-bold"
              style={{ color: selectedStyle === 'night' ? '#F3F0DD' : '#141414' }}
            >
              Made with Proofly
            </div>
          </div>
        ) : (
          <div>
            {selectedStyle === 'red' && <ScarletPassCard {...cardProps} />}
            {selectedStyle === 'blue' && <HapeCollectibleCard {...cardProps} />}
            {selectedStyle === 'cyber' && <CyberpunkHoloCard {...cardProps} />}
            {selectedStyle === 'luxe' && <EditorialAuraCard {...cardProps} />}
          </div>
        )}
          </motion.div>
        </AnimatePresence>

        {/* Style Selector Chips */}
        <LayoutGroup id="share-style-group">
          <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-full my-[18px]">
            {(
              [
                ['cream', 'Cream'],
                ['green', 'Green'],
                ['night', 'Night'],
                ['red', 'Scarlet'],
                ['blue', '3D Hape'],
                ['cyber', 'Cyber'],
                ['luxe', 'Editorial'],
              ] as [CardStyle, string][]
            ).map(([key, label]) => {
              const on = selectedStyle === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={`chip relative overflow-hidden ${on ? 'on' : ''}`}
                  style={{ background: on ? 'transparent' : undefined }}
                  onClick={() => setSelectedStyle(key)}
                >
                  {on && (
                    <motion.span
                      layoutId="share-style-chip"
                      transition={X_SPRING}
                      className="absolute inset-0 rounded-full bg-[var(--tx)]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Photo Source Switcher for Photo Cards */}
        {!isHillsCard && (
          <LayoutGroup id="share-source-group">
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                className={`chip relative overflow-hidden ${photoSource === 'avatar' && userAvatar ? 'on' : ''}`}
                style={{ background: photoSource === 'avatar' && userAvatar ? 'transparent' : undefined }}
                onClick={() => {
                  if (!userAvatar) navigate('/profile');
                  else setPhotoSource('avatar');
                }}
              >
                {photoSource === 'avatar' && userAvatar && (
                  <motion.span
                    layoutId="share-source-chip"
                    transition={X_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--tx)]"
                  />
                )}
                <span className="relative z-10">{userAvatar ? 'My profile' : '+ Add profile'}</span>
              </button>
              <button
                type="button"
                className={`chip relative overflow-hidden ${photoSource === 'poster' || !userAvatar ? 'on' : ''}`}
                style={{ background: photoSource === 'poster' || !userAvatar ? 'transparent' : undefined }}
                onClick={() => setPhotoSource('poster')}
              >
                {(photoSource === 'poster' || !userAvatar) && (
                  <motion.span
                    layoutId="share-source-chip"
                    transition={X_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--tx)]"
                  />
                )}
                <span className="relative z-10">Tracker poster</span>
              </button>
            </div>
          </LayoutGroup>
        )}

        <div className="w-full flex flex-col gap-2.5">
          <motion.button
            type="button"
            className="btn"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            transition={X_SPRING}
            disabled={isExporting}
            onClick={handleShare}
          >
            {isExporting ? 'Preparing card...' : 'Share streak'}
          </motion.button>
          <motion.button
            type="button"
            className="btn2"
            whileTap={{ scale: 0.96 }}
            transition={X_SPRING}
            disabled={isExporting}
            onClick={handleDownloadPNG}
          >
            Save card image
          </motion.button>
          <motion.button
            type="button"
            className="btn2"
            whileTap={{ scale: 0.96 }}
            transition={X_SPRING}
            onClick={handleCopyCaption}
          >
            Copy caption
          </motion.button>
          <p className="text-[13px] text-[var(--tx2)] leading-[1.5] mt-2 text-center">
            Tip: save or screenshot the card to post it to your story.
          </p>
        </div>
      </div>

      <div className="h-[140px]" />

      <XToastPill message={toastMessage} bottom={104} />
    </div>
  );
};
