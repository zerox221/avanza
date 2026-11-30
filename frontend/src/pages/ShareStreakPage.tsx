/**
 * Proofly Pro - Share Streak Card Screen
 * Follows Page 2, 7, 8, 10 of Proofly Pro Specification
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { api } from '../services/api';
import { Tracker, Photo } from '../types';
import {
  ArrowLeft,
  Share2,
  Copy,
  Download,
  Flame,
  Check,
} from 'lucide-react';

type CardStyle = 'noir' | 'mint' | 'paper';

export const ShareStreakPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState<CardStyle>('noir');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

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
        console.error('Failed to load share data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  // Styles configuration per Section 6 (Page 10)
  const STYLES = {
    noir: {
      bg: '#000000',
      text: '#F2F4F5',
      accent: '#2DD4A7',
      numeral: '#2DD4A7',
      dotDone: '#2DD4A7',
      dotPhoto: '#F2F4F5',
      dotMiss: 'rgba(255, 255, 255, 0.12)',
      hillFront: '#2DD4A7',
      hillBack: '#14463B',
      cardBorder: '#23272C',
    },
    mint: {
      bg: '#2DD4A7',
      text: '#00110C',
      accent: '#00110C',
      numeral: '#00110C',
      dotDone: '#0B4F3F',
      dotPhoto: '#00110C',
      dotMiss: 'rgba(0, 17, 12, 0.15)',
      hillFront: '#BDF3E2',
      hillBack: '#0B8F72',
      cardBorder: 'transparent',
    },
    paper: {
      bg: '#FFFFFF',
      text: '#0F1419',
      accent: '#0B8F72',
      numeral: '#0B8F72',
      dotDone: '#8FD8C3',
      dotPhoto: '#0B8F72',
      dotMiss: '#E6E9EC',
      hillFront: '#8FD8C3',
      hillBack: '#CFEFE5',
      cardBorder: '#E6E9EC',
    },
  };

  const currentTheme = STYLES[selectedStyle];
  const streak = Math.max(tracker?.currentStreak || 0, photos.length > 0 ? photos.length : 1);
  const totalPhotos = photos.length;

  // Date range formatted string
  const dateRangeStr = tracker?.startDate
    ? `${new Date(tracker.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
    : 'Oct 20 – Today';

  // 12-week dot grid: 12 cols x 7 rows = 84 dots
  const totalDots = 84;
  const completedDots = Math.min(totalDots, totalPhotos || streak);

  const handleCopyCaption = () => {
    const caption = `🔥 ${streak}-day streak on my "${tracker?.name || 'routine'}" journey! Documenting progress every single day on Proofly. #Proofly #DailyProgress`;
    navigator.clipboard.writeText(caption);
    showToast('Caption copied!');
  };

  const handleNativeShare = async () => {
    const caption = `🔥 ${streak}-day streak on my "${tracker?.name || 'routine'}" journey on Proofly!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Proofly — ${tracker?.name || 'Streak'}`,
          text: caption,
          url: window.location.href,
        });
      } catch (e) {
        handleCopyCaption();
      }
    } else {
      handleCopyCaption();
    }
  };

  const handleDownloadPNG = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2.5,
        backgroundColor: currentTheme.bg,
      });
      const link = document.createElement('a');
      link.download = `proofly-streak-${tracker?.name?.toLowerCase().replace(/\s+/g, '-') || 'card'}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Card saved as PNG');
    } catch (err) {
      console.error('Failed to export card:', err);
      showToast('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col pb-10 bg-[var(--bg)] text-[var(--tx)]">
        {/* Header */}
        <header className="sticky top-0 z-30 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx)] hover:bg-[var(--chip)] transition-colors shrink-0 -ml-1"
          >
            <ArrowLeft size={18} />
          </button>

          <span className="font-bold text-sm text-[var(--tx)]">
            Share your streak
          </span>

          <button
            onClick={handleDownloadPNG}
            disabled={isExporting}
            aria-label="Download PNG"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors"
          >
            <Download size={17} />
          </button>
        </header>

        {/* Content Body */}
        <main className="p-4 flex flex-col items-center gap-5 flex-1">
          {/* Style Selector Pills: Noir, Mint, Paper */}
          <div className="h-10 p-1 rounded-full bg-[var(--chip)] flex items-center gap-1">
            {(['noir', 'mint', 'paper'] as const).map((s) => {
              const isSel = selectedStyle === s;
              const label = s.charAt(0).toUpperCase() + s.slice(1);
              return (
                <button
                  key={s}
                  onClick={() => setSelectedStyle(s)}
                  className={`h-8 px-4 rounded-full text-xs font-bold capitalize transition-all ${
                    isSel
                      ? 'bg-[var(--bg)] text-[var(--tx)] shadow-sm'
                      : 'text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* 350 x 540 Share Card */}
          <div
            ref={cardRef}
            style={{
              width: '350px',
              height: '540px',
              backgroundColor: currentTheme.bg,
              color: currentTheme.text,
              borderColor: currentTheme.cardBorder,
            }}
            className="rounded-[28px] border shadow-2xl p-6 flex flex-col justify-between relative overflow-hidden select-none transition-colors duration-300"
          >
            {/* Top Row: Wordmark & Date Range */}
            <div className="flex items-center justify-between z-10">
              <span className="font-bold text-lg tracking-tight">
                proofly<span style={{ color: currentTheme.accent }}>.</span>
              </span>
              <span className="text-xs font-mono opacity-70">
                {dateRangeStr}
              </span>
            </div>

            {/* Middle Section: Streak Numeral & Tracker Name */}
            <div className="flex flex-col items-center text-center my-auto z-10">
              <span
                style={{ color: currentTheme.numeral }}
                className="font-bold text-[72px] leading-[0.9] tracking-tight tabular-nums"
              >
                {streak}
              </span>
              <span className="text-sm font-semibold tracking-wider uppercase opacity-85 mt-1">
                DAY STREAK
              </span>
              <h2 className="font-bold text-xl tracking-tight mt-2 max-w-[280px] truncate">
                {tracker?.name || 'Visual Progress'}
              </h2>
            </div>

            {/* 12-Week Dot Grid (12 cols x 7 rows = 84 dots) */}
            <div className="flex flex-col items-center gap-1.5 z-10 mb-2">
              <div className="grid grid-cols-12 gap-1.5 p-2 rounded-xl bg-black/10 backdrop-blur-xs">
                {Array.from({ length: totalDots }).map((_, idx) => {
                  const isDone = idx < completedDots;
                  const isToday = idx === completedDots - 1;
                  return (
                    <div
                      key={idx}
                      className="w-2.5 h-2.5 rounded-full transition-colors"
                      style={{
                        backgroundColor: isToday
                          ? currentTheme.dotPhoto
                          : isDone
                          ? currentTheme.dotDone
                          : currentTheme.dotMiss,
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex items-center justify-between w-full px-2 text-[11px] opacity-75 font-mono">
                <span>{totalPhotos} photos captured</span>
                <span>{streak} consecutive</span>
              </div>
            </div>

            {/* Rolling Hills SVG Illustration at Bottom */}
            <div className="absolute inset-x-0 bottom-0 h-[100px] pointer-events-none z-0 overflow-hidden">
              <svg
                viewBox="0 0 350 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full object-cover"
              >
                {/* Back Hill */}
                <path
                  d="M0 100 L0 55 Q90 20 200 60 Q280 85 350 45 L350 100 Z"
                  fill={currentTheme.hillBack}
                  opacity="0.85"
                />
                {/* Front Hill */}
                <path
                  d="M0 100 L0 75 Q120 40 240 70 Q300 82 350 65 L350 100 Z"
                  fill={currentTheme.hillFront}
                  opacity="0.9"
                />
              </svg>
            </div>

            {/* Footer Wordmark */}
            <div className="flex items-center justify-center z-10 pt-2">
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-60">
                Made with Proofly
              </span>
            </div>
          </div>

          {/* Action Buttons: Share & Copy Caption */}
          <div className="flex flex-col w-full max-w-[350px] gap-2.5 pt-2">
            <button
              onClick={handleNativeShare}
              className="h-12 rounded-full bg-[var(--pr)] text-[var(--on)] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-[var(--pr)]/20"
            >
              <Share2 size={16} /> Share
            </button>
            <button
              onClick={handleCopyCaption}
              className="h-11 rounded-full border border-[var(--bd)] bg-[var(--card)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--chip)] transition-colors flex items-center justify-center gap-1.5"
            >
              <Copy size={14} /> Copy caption
            </button>
          </div>
        </main>

        {/* Toast */}
        {toastMessage && (
          <div className="fixed bottom-[80px] left-0 right-0 z-50 max-w-[480px] mx-auto px-4 pointer-events-none">
            <div className="px-4 py-2.5 rounded-full bg-[var(--tx)] text-[var(--bg)] text-sm font-semibold shadow-lg text-center mx-auto w-fit pointer-events-auto">
              {toastMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
