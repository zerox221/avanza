/**
 * Avanza Visual Progress Tracking SaaS - Shareable Progress Card Generator
 * Proofly's signature viral feature: renders stunning branded graphics
 * formatted for Instagram Stories (9:16), Instagram Posts (4:5), Square (1:1), and X (16:9).
 */

import React, { useState, useRef } from 'react';
import { toPng } from 'html-to-image';
import {
  Download,
  Share2,
  X,
  Sparkles,
  Flame,
  Trophy,
  Calendar,
  Layers,
  Check,
} from 'lucide-react';
import { Photo, Tracker } from '../../types';
import { getImageUrl } from '../../services/api';

interface ShareCardGeneratorProps {
  tracker: Tracker;
  photos: Photo[];
  beforePhoto?: Photo | null;
  afterPhoto?: Photo | null;
  isOpen: boolean;
  onClose: () => void;
}

type CardType =
  | 'daily_achievement'
  | 'seven_day_streak'
  | 'thirty_day_milestone'
  | 'transformation'
  | 'overall_progress';

type AspectRatio = 'story' | 'portrait' | 'square' | 'landscape';

export const ShareCardGenerator: React.FC<ShareCardGeneratorProps> = ({
  tracker,
  photos,
  beforePhoto,
  afterPhoto,
  isOpen,
  onClose,
}) => {
  const [cardType, setCardType] = useState<CardType>('daily_achievement');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('story');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Selected or latest photo
  const latestPhoto = photos.length > 0 ? photos[photos.length - 1] : null;
  const initialPhoto = photos.length > 0 ? photos[0] : null;

  const resolvedBefore = beforePhoto || initialPhoto;
  const resolvedAfter = afterPhoto || latestPhoto;

  // Aspect ratio style dimensions
  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'story': // 9:16
        return 'w-[320px] h-[568px] sm:w-[360px] sm:h-[640px]';
      case 'portrait': // 4:5
        return 'w-[320px] h-[400px] sm:w-[360px] sm:h-[450px]';
      case 'square': // 1:1
        return 'w-[320px] h-[320px] sm:w-[360px] sm:h-[360px]';
      case 'landscape': // 16:9
        return 'w-[360px] h-[202px] sm:w-[480px] sm:h-[270px]';
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setDownloadSuccess(false);

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2, // High resolution export
      });

      const link = document.createElement('a');
      link.download = `avanza_${tracker.name.replace(/\s+/g, '_').toLowerCase()}_${cardType}.png`;
      link.href = dataUrl;
      link.click();

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to export card image:', err);
      alert('Could not export image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);

    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'avanza-proof.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Avanza — ${tracker.name}`,
          text: `One day. One photo. Visible proof of progress with Avanza.`,
        });
      } else {
        // Fallback to direct download
        handleDownload();
      }
    } catch (err) {
      console.log('Native share canceled or unsupported.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#16181D] border border-[#23262D] rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row my-auto">
        {/* Left Column: Interactive Controls */}
        <div className="w-full md:w-80 p-5 border-b md:border-b-0 md:border-r border-[#23262D] bg-[#101114] flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C6F04A]" />
              <h3 className="font-heading font-bold text-base text-[#EEF0F2]">
                Shareable Proof Card
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-[#55606D] hover:text-[#EEF0F2] md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Card Type Selector */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1.5">
              Card Template
            </label>
            <div className="flex flex-col gap-1">
              {[
                { id: 'daily_achievement', label: 'Daily Achievement', icon: Sparkles },
                { id: 'seven_day_streak', label: '7-Day Streak', icon: Flame },
                { id: 'thirty_day_milestone', label: '30-Day Milestone', icon: Trophy },
                { id: 'transformation', label: 'Before & After Transformation', icon: Layers },
                { id: 'overall_progress', label: 'Overall Journey Progress', icon: Calendar },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCardType(item.id as CardType)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                      cardType === item.id
                        ? 'bg-[#2547E8] text-white'
                        : 'bg-[#16181D] text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#1D2027]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1.5">
              Format & Aspect Ratio
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'story', label: 'Story (9:16)' },
                { id: 'portrait', label: 'Post (4:5)' },
                { id: 'square', label: 'Square (1:1)' },
                { id: 'landscape', label: 'Post (16:9)' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setAspectRatio(item.id as AspectRatio)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold text-center transition-colors ${
                    aspectRatio === item.id
                      ? 'bg-[#C6F04A] text-black'
                      : 'bg-[#16181D] text-[#8E99A8] hover:text-[#EEF0F2]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Download & Share Actions */}
          <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-[#23262D]">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {downloadSuccess ? (
                <>
                  <Check className="w-4 h-4 text-[#C6F04A]" />
                  <span>Card Saved!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download High-Res PNG</span>
                </>
              )}
            </button>

            {typeof navigator.share === 'function' && (
              <button
                onClick={handleNativeShare}
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors"
              >
                <Share2 className="w-4 h-4 text-[#8E99A8]" />
                <span>Share via Device</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Live Card Graphic Preview */}
        <div className="flex-1 p-6 bg-black flex flex-col items-center justify-center overflow-auto min-h-[460px]">
          {/* Card Frame Container that gets captured */}
          <div
            ref={cardRef}
            className={`relative bg-[#101114] border border-[#23262D] rounded-2xl overflow-hidden flex flex-col justify-between p-5 text-white shadow-2xl transition-all ${getAspectClass()}`}
            style={{
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 40px rgba(37, 71, 232, 0.1)',
            }}
          >
            {/* Top Bar: Avanza Logo & Category */}
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-[#16181D] border border-[#2547E8]/40 p-0.5">
                  <img src="/avanza-logo.svg" alt="Avanza" className="w-full h-full object-contain" />
                </div>
                <span className="font-heading font-extrabold text-sm tracking-wider text-white">
                  AVANZA
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#C6F04A] bg-[#C6F04A]/10 px-2 py-0.5 rounded border border-[#C6F04A]/30">
                {tracker.category}
              </span>
            </div>

            {/* Middle Content depending on Template */}
            <div className="my-auto py-2 flex flex-col items-center justify-center text-center z-10 w-full">
              {cardType === 'transformation' && resolvedBefore && resolvedAfter ? (
                /* Transformation Before & After Layout */
                <div className="w-full flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2 w-full">
                    {/* Before thumbnail */}
                    <div className="relative rounded-xl overflow-hidden aspect-[4/5] bg-black border border-white/10">
                      <img
                        src={getImageUrl(resolvedBefore.imageUrl)}
                        alt="Before"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 text-[9px] font-mono font-bold bg-black/80 px-1.5 py-0.5 rounded text-[#8E99A8]">
                        DAY {resolvedBefore.dayNumber}
                      </span>
                    </div>

                    {/* After thumbnail */}
                    <div className="relative rounded-xl overflow-hidden aspect-[4/5] bg-black border border-[#C6F04A]/30">
                      <img
                        src={getImageUrl(resolvedAfter.imageUrl)}
                        alt="After"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 text-[9px] font-mono font-bold bg-[#C6F04A] px-1.5 py-0.5 rounded text-black">
                        DAY {resolvedAfter.dayNumber}
                      </span>
                    </div>
                  </div>
                  <h4 className="font-heading font-bold text-sm text-[#EEF0F2] truncate mt-1">
                    {tracker.name}
                  </h4>
                </div>
              ) : latestPhoto ? (
                /* Single Photo Highlight Layout */
                <div className="w-full flex flex-col items-center gap-2">
                  <div className="relative w-full max-h-[220px] rounded-xl overflow-hidden bg-black border border-[#23262D]">
                    <img
                      src={getImageUrl(latestPhoto.imageUrl)}
                      alt="Today's progress"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-mono font-bold text-[#C6F04A]">
                      DAY {latestPhoto.dayNumber}
                    </div>
                  </div>

                  <div className="mt-1">
                    <h4 className="font-heading font-bold text-base text-[#EEF0F2] leading-tight">
                      {tracker.name}
                    </h4>
                    {cardType === 'seven_day_streak' && (
                      <p className="text-xs text-[#C6F04A] font-semibold mt-0.5 flex items-center justify-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-[#C6F04A]" />
                        <span>7-Day Streak Complete!</span>
                      </p>
                    )}
                    {cardType === 'thirty_day_milestone' && (
                      <p className="text-xs text-[#C6F04A] font-semibold mt-0.5 flex items-center justify-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-[#C6F04A]" />
                        <span>30 Days of Visual Proof!</span>
                      </p>
                    )}
                    {cardType === 'daily_achievement' && (
                      <p className="text-xs text-[#8E99A8] mt-0.5">
                        {latestPhoto.captureDateStr} • {latestPhoto.captureTimeStr}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#8E99A8]">No captured photos yet.</div>
              )}
            </div>

            {/* Bottom Footer: Stats & Avanza Brand Motto */}
            <div className="pt-3 border-t border-[#23262D] flex items-center justify-between text-left z-10">
              <div className="flex flex-col">
                <span className="text-[10px] text-[#8E99A8] font-mono">JOURNEY STATS</span>
                <span className="text-xs font-bold text-[#EEF0F2]">
                  {photos.length} Photos • {tracker.currentStreak || 0}d Streak
                </span>
              </div>

              <div className="text-right">
                <span className="text-[9px] uppercase tracking-wider font-mono text-[#55606D] block">
                  AVANZA APP
                </span>
                <span className="text-[10px] text-[#C6F04A] font-medium">One Day. One Photo.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
