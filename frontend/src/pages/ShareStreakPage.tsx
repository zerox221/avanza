import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { api } from '../services/api';
import { Tracker, Photo } from '../types';
import { AvanzaBrand } from '../components/common/AvanzaBrand';
import {
  X,
  ArrowLeft,
  Share2,
  Copy,
  Download,
  Check,
  Sparkles,
} from 'lucide-react';

type CardStyle = 'electric' | 'mist' | 'carbon';

export const ShareStreakPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState<CardStyle>('electric');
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
        console.error('Failed to load share card data:', err);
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

  // 12-week dot grid: 12 columns x 7 rows = 84 dots
  const totalDots = 84;
  const streak = tracker?.currentStreak || (photos.length > 0 ? photos.length : 1);
  const totalDays = photos.length;
  const consistency = tracker?.completionRate || 100;

  // Dot styles per Section 7 of PDF
  const styleConfig = {
    electric: {
      bg: '#2547E8',
      tx: '#EEF0F2',
      txAccent: '#C6F04A',
      numColor: '#C6F04A',
      dotDone: '#C6F04A',
      dotPhoto: '#EEF0F2',
      dotMiss: 'rgba(255, 255, 255, 0.20)',
      hillFront: '#C6F04A',
      hillBack: '#5F31C4',
      badgeBorder: 'rgba(255, 255, 255, 0.2)',
    },
    mist: {
      bg: '#EEF0F2',
      tx: '#101114',
      txAccent: '#2547E8',
      numColor: '#2547E8',
      dotDone: '#7D92F2',
      dotPhoto: '#2547E8',
      dotMiss: '#D9DDE3',
      hillFront: '#C6F04A',
      hillBack: '#5F31C4',
      badgeBorder: '#DADEE4',
    },
    carbon: {
      bg: '#101114',
      tx: '#EEF0F2',
      txAccent: '#C6F04A',
      numColor: '#C6F04A',
      dotDone: '#C6F04A',
      dotPhoto: '#EEF0F2',
      dotMiss: 'rgba(255, 255, 255, 0.14)',
      hillFront: '#C6F04A',
      hillBack: '#2547E8',
      badgeBorder: '#2A2D35',
    },
  };

  const currentTheme = styleConfig[selectedStyle];

  const captionText = `🔥 ${streak}-day streak on my "${tracker?.name || 'Journey'}" with @Avanza! One day. One photo. Visible proof of transformation. #Avanza #Progress #Consistency`;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(captionText);
      showToast('Caption copied to clipboard!');
    } catch {
      showToast('Caption ready to share.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${streak}-Day Streak • Avanza`,
          text: captionText,
          url: window.location.origin,
        });
        showToast('Shared successfully!');
        return;
      } catch (err) {
        // User cancelled or fallback
      }
    }
    handleCopyCaption();
  };

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    try {
      setIsExporting(true);
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
      });
      const link = document.createElement('a');
      link.download = `avanza-streak-${streak}days-${selectedStyle}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Card image downloaded!');
    } catch (err) {
      console.error('Failed to export card image:', err);
      showToast('Failed to export card.');
    } finally {
      setIsExporting(false);
    }
  };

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

        <h1 className="font-sora font-bold text-base text-[var(--tx)]">
          Share your streak
        </h1>

        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="px-5 py-5 flex flex-col items-center gap-5">
        {/* Style Selector Chips */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[var(--chip)] border border-[var(--bd)]">
          {(['electric', 'mist', 'carbon'] as CardStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => setSelectedStyle(style)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                selectedStyle === style
                  ? 'bg-[var(--pr)] text-white shadow-sm'
                  : 'text-[var(--tx2)] hover:text-[var(--tx)]'
              }`}
            >
              {style}
            </button>
          ))}
        </div>

        {/* The Exact 350 x 540 Share Card */}
        <div className="relative shadow-2xl rounded-[32px] overflow-hidden select-none">
          <div
            ref={cardRef}
            style={{ backgroundColor: currentTheme.bg, color: currentTheme.tx }}
            className="w-[350px] h-[540px] p-6 flex flex-col justify-between relative overflow-hidden font-sans"
          >
            {/* Top Row: Avanza Wordmark & Date */}
            <div className="flex items-center justify-between z-10">
              <span className="font-sora font-extrabold text-2xl tracking-tight flex items-baseline">
                avanza<span style={{ color: currentTheme.numColor }}>.</span>
              </span>

              <span
                style={{ borderColor: currentTheme.badgeBorder }}
                className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border backdrop-blur-sm"
              >
                {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </span>
            </div>

            {/* Middle Section: Big Streak Numeral & Journey Name */}
            <div className="flex flex-col z-10 -mt-2">
              <span
                style={{ color: currentTheme.numColor }}
                className="font-sora font-extrabold text-[84px] leading-[0.9] tracking-[-0.04em]"
              >
                {streak}
              </span>
              <span className="text-base font-sora font-bold tracking-tight opacity-90 -mt-1">
                day streak
              </span>

              <h2 className="font-sora font-bold text-xl leading-tight line-clamp-1 mt-3">
                {tracker?.name || 'Daily Transformation'}
              </h2>
              <span className="text-xs opacity-75 mt-0.5">
                {tracker?.category || 'Personal Growth'}
              </span>
            </div>

            {/* 12-Week Dot Grid (12 cols x 7 rows) */}
            <div className="z-10 flex flex-col gap-1.5">
              <div className="grid grid-cols-12 gap-1.5 p-3 rounded-2xl bg-black/10 backdrop-blur-sm">
                {Array.from({ length: totalDots }).map((_, i) => {
                  const isDone = i < streak;
                  return (
                    <div
                      key={i}
                      className="w-4 h-4 rounded-full transition-all flex items-center justify-center"
                      style={{
                        backgroundColor: isDone ? currentTheme.dotDone : currentTheme.dotMiss,
                      }}
                    />
                  );
                })}
              </div>

              {/* Stats Footer Row */}
              <div className="flex items-center justify-between text-[11px] font-mono font-bold px-1 opacity-80">
                <span>{totalDays} days captured</span>
                <span>{consistency}% consistency</span>
              </div>
            </div>

            {/* Hills Illustration & "Made with Avanza" footer */}
            <div className="absolute inset-x-0 bottom-0 h-[100px] pointer-events-none overflow-hidden">
              <svg viewBox="0 0 350 100" className="w-full h-full" preserveAspectRatio="none">
                {/* Back Hill */}
                <path
                  d="M-40 100 Q100 20 280 65 Q330 80 390 100 Z"
                  fill={currentTheme.hillBack}
                  opacity="0.85"
                />
                {/* Front Hill */}
                <path
                  d="M-20 100 Q130 40 370 100 Z"
                  fill={currentTheme.hillFront}
                />
              </svg>

              <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-mono font-bold tracking-wider text-[#101114]">
                Made with Avanza
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons: Share, Copy caption, Download PNG */}
        <div className="flex flex-col gap-2.5 w-full max-w-[350px]">
          <button
            onClick={handleShare}
            className="h-[52px] rounded-xl bg-[#C6F04A] text-[#101114] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#C6F04A]/25 hover:scale-[1.01] active:scale-95 transition-all"
          >
            <Share2 size={18} /> Share to Instagram
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleCopyCaption}
              className="h-11 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[var(--chip)] transition-colors"
            >
              <Copy size={14} /> Copy caption
            </button>

            <button
              onClick={handleDownloadImage}
              disabled={isExporting}
              className="h-11 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[var(--chip)] transition-colors"
            >
              <Download size={14} />
              {isExporting ? 'Exporting...' : 'Download PNG'}
            </button>
          </div>
        </div>
      </main>

      {/* Floating Toast Pill (Bottom pill above nav, inverted colors, auto-dismiss 2.2s) */}
      {toastMessage && (
        <div className="fixed bottom-[96px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <Check size={14} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
